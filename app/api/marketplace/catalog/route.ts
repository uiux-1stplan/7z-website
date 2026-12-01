import { NextRequest, NextResponse } from "next/server";
import crypto from "crypto";
import nodemailer from "nodemailer";
import { getDb } from "@/lib/admin/db";

export const dynamic = "force-dynamic";

function roundUsd(val: number): number {
  return Math.max(0, Math.round(val * 100) / 100);
}

function verifyWhopSignature(rawBody: string, req: NextRequest, secret: string): boolean {
  if (!secret) return false;
  const whopSig = req.headers.get("x-whop-signature");
  if (whopSig) {
    const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
    try {
      return crypto.timingSafeEqual(Buffer.from(whopSig), Buffer.from(expected));
    } catch {
      return false;
    }
  }
  const msgId = req.headers.get("webhook-id");
  const msgTs = req.headers.get("webhook-timestamp");
  const msgSig = req.headers.get("webhook-signature");
  if (!msgId || !msgTs || !msgSig) return false;

  const cleanSecret = secret.startsWith("whsec_") ? secret.slice(6) : secret;
  let secretBytes: Buffer;
  try {
    secretBytes = Buffer.from(cleanSecret, "base64");
  } catch {
    secretBytes = Buffer.from(secret, "utf8");
  }
  const toSign = `${msgId}.${msgTs}.${rawBody}`;
  const expectedB64 = crypto.createHmac("sha256", secretBytes).update(toSign).digest("base64");
  const signatures = msgSig.split(" ").map((s) => (s.includes(",") ? s.split(",")[1] : s));
  return signatures.some((sig) => {
    try {
      return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedB64));
    } catch {
      return false;
    }
  });
}

async function sendWelcomeEmail(to: string, fullName: string, productTitle: string, orderId: string) {
  const user = (process.env.ZOHO_SMTP_USER || process.env.SMTP_USER || "creative@7z-magic.com").trim();
  const pass = (process.env.ZOHO_SMTP_PASS || process.env.SMTP_PASS || "").trim();
  if (!pass || !to) return;

  const transporter = nodemailer.createTransport({
    host: "smtp.zoho.com",
    port: 465,
    secure: true,
    auth: { user, pass },
  });

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background:#09090b; color:#fafafa; padding:32px; border-radius:12px; max-width:600px; margin:0 auto;">
      <h1 style="color:#ffffff; font-size:22px; margin-bottom:12px;">Welcome to 7Z-Magic — Cinema Pass Confirmed</h1>
      <p style="color:#d4d4d8; font-size:15px; line-height:1.6;">Hi ${fullName || "Creator"},</p>
      <p style="color:#d4d4d8; font-size:15px; line-height:1.6;">Your payment for <strong>${productTitle || "7Z-Magic Product"}</strong> has been confirmed.</p>
      <div style="background:#18181b; border:1px solid #27272a; border-radius:8px; padding:16px; margin:20px 0;">
        <p style="margin:0; color:#a1a1aa; font-size:13px;">Order Reference</p>
        <p style="margin:4px 0 0; color:#ffffff; font-size:15px; font-weight:600;">${orderId}</p>
      </div>
      <p style="color:#d4d4d8; font-size:14px; line-height:1.6;">You can access your student portal anytime at <a href="https://nexus.7z-magic.com/student-access" style="color:#38bdf8;">nexus.7z-magic.com/student-access</a>.</p>
      <p style="color:#71717a; font-size:12px; margin-top:28px;">7Z-Magic Studio · creative@7z-magic.com</p>
    </div>
  `;

  await transporter.sendMail({
    from: `"7Z-Magic Studio" <${user}>`,
    to,
    subject: `7Z-Magic Cinema Pass Confirmed — ${productTitle || orderId}`,
    html,
  });
}

async function handleWhopWebhook(req: NextRequest) {
  const secret = (process.env.WHOP_WEBHOOK_SECRET || "").trim();
  const rawBody = await req.text();

  if (!verifyWhopSignature(rawBody, req, secret)) {
    return NextResponse.json({ ok: false, error: "Invalid Whop webhook signature" }, { status: 401 });
  }

  let event: any;
  try {
    event = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON payload" }, { status: 400 });
  }

  const eventType = String(event?.type || event?.action || "");
  if (eventType !== "payment.succeeded" && eventType !== "payment_succeeded") {
    return NextResponse.json({ ok: true, ignored: true, eventType });
  }

  const data = event?.data || {};
  const meta = data?.metadata || data?.checkout_configuration?.metadata || {};
  const orderId = String(meta.order_id || "").trim();
  const productId = String(meta.product_id || "").trim();
  const promoCode = String(meta.promo_code || "").trim().toUpperCase();
  const customerEmail = String(meta.customer_email || data?.user?.email || "").trim().toLowerCase();
  const customerName = String(meta.customer_name || data?.user?.name || "Student").trim();
  const customerPhone = String(meta.customer_phone || "").trim();

  const sql = getDb();
  try {
    await sql`BEGIN`;

    if (orderId) {
      await sql`
        UPDATE course_registrations
        SET payment_status = 'PAID',
            status = 'approved',
            updated_at = NOW()
        WHERE registration_id = ${orderId}
      `;
    }

    if (customerEmail) {
      const studentRows = await sql`
        INSERT INTO academy_students (full_name, email, phone, status)
        VALUES (${customerName}, ${customerEmail}, ${customerPhone}, 'active')
        ON CONFLICT (LOWER(TRIM(email)))
        DO UPDATE SET
          full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), academy_students.full_name),
          phone = COALESCE(NULLIF(EXCLUDED.phone, ''), academy_students.phone),
          status = 'active',
          updated_at = NOW()
        RETURNING id
      `;
      const studentId = studentRows?.[0]?.id;
      if (studentId && productId) {
        await sql`
          INSERT INTO student_course_enrollments (student_id, course_id, status)
          VALUES (${studentId}, ${productId}, 'active')
          ON CONFLICT DO NOTHING
        `;
      }
    }

    if (promoCode) {
      await sql`
        UPDATE course_discount_codes
        SET updated_at = NOW()
        WHERE UPPER(TRIM(code)) = ${promoCode}
      `.catch(() => null);
    }

    await sql`COMMIT`;
  } catch (err: unknown) {
    await sql`ROLLBACK`.catch(() => null);
    const message = err instanceof Error ? err.message : "Webhook transaction failed";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }

  if (customerEmail) {
    await sendWelcomeEmail(customerEmail, customerName, productId || "7Z-Magic Course", orderId || data?.id || "WHOP").catch(() => null);
  }

  return NextResponse.json({ ok: true, fulfilled: true, orderId });
}

export async function GET() {
  try {
    const sql = getDb();
    const products = await sql`
      SELECT *
      FROM marketplace_products
      WHERE is_active = true
      ORDER BY id ASC
    `;
    const normalized = products.map((p: any) => ({ ...p, title: p.title || p.title_en || p.name || p.title_ar || p.id }));
    return NextResponse.json(
      { ok: true, products: normalized },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load catalog";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const isWebhook =
    req.nextUrl.searchParams.get("webhook") === "whop" ||
    req.headers.has("webhook-signature") ||
    req.headers.has("x-whop-signature");

  if (isWebhook) {
    return handleWhopWebhook(req);
  }

  try {
    const body = await req.json();
    const productId = String(body?.productId || "").trim();
    const promoCode = String(body?.promoCode || "").trim().toUpperCase();
    const fullName = String(body?.fullName || "").trim();
    const email = String(body?.email || "").trim().toLowerCase();
    const phone = String(body?.phone || "").trim();
    const country = String(body?.country || "").trim();
    const theme = String(body?.theme || "dark").toLowerCase() === "light" ? "light" : "dark";

    if (!productId || !email || !fullName) {
      return NextResponse.json(
        { ok: false, error: "productId, fullName, and email are required" },
        { status: 400 }
      );
    }

    const sql = getDb();
    const productRows = await sql`
      SELECT *
      FROM marketplace_products
      WHERE id = ${productId} AND is_active = true
      LIMIT 1
    `;

    if (!productRows || productRows.length === 0) {
      return NextResponse.json({ ok: false, error: "Product not found" }, { status: 404 });
    }

    const product = productRows[0];
    const productTitle = String((product as any).title || (product as any).title_en || (product as any).name || (product as any).title_ar || product.id);
    const baseUsd = Number(product.price_usd || 0);
    let netUsd = baseUsd;
    let discountUsd = 0;
    let appliedPromoCode = "";
    let affiliateName = "";

    if (promoCode) {
      const promoRows = await sql`
        SELECT c.code, c.discount_percent, c.discount_amount, c.discount_type, c.status, c.max_redemptions, c.expires_at,
               COALESCE(NULLIF(a.name, ''), c.affiliate_name, '') AS affiliate_name
        FROM course_discount_codes c
        LEFT JOIN course_admin_affiliates a ON a.id = c.affiliate_id
        WHERE UPPER(TRIM(c.code)) = ${promoCode}
        LIMIT 1
      `;

      if (promoRows && promoRows.length > 0) {
        const promo = promoRows[0];
        const isActive = String(promo.status || "").toLowerCase() === "active";
        const notExpired = !promo.expires_at || new Date(promo.expires_at) > new Date();

        let underLimit = true;
        if (promo.max_redemptions) {
          const usedRows = await sql`
            SELECT COUNT(*)::int AS count
            FROM course_registrations
            WHERE UPPER(TRIM(coupon_code)) = ${promoCode}
          `.catch(() => [{ count: 0 }]);
          underLimit = Number(usedRows?.[0]?.count || 0) < Number(promo.max_redemptions);
        }

        if (isActive && notExpired && underLimit) {
          const dtype = String(promo.discount_type || "percentage").toLowerCase();
          const pct = Number(promo.discount_percent || 0);
          const fixedAmt = Number(promo.discount_amount || 0);
          if (dtype === "fixed" && fixedAmt > 0) {
            discountUsd = roundUsd(Math.min(baseUsd - 0.5, fixedAmt));
            netUsd = roundUsd(Math.max(0.5, baseUsd - discountUsd));
            appliedPromoCode = promo.code.toUpperCase();
            affiliateName = promo.affiliate_name || "";
          } else if (pct > 0) {
            discountUsd = roundUsd((baseUsd * pct) / 100);
            netUsd = roundUsd(Math.max(0.5, baseUsd - discountUsd));
            appliedPromoCode = promo.code.toUpperCase();
            affiliateName = promo.affiliate_name || "";
          }
        }
      }
    }

    const orderId = `WHOP-${Date.now()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;

    await sql`
      INSERT INTO course_registrations (
        registration_id, full_name, email, phone, country, course_id, course_title,
        payment_provider, payment_status, status, original_price_usd, final_price_usd,
        coupon_code, affiliate_name
      )
      VALUES (
        ${orderId}, ${fullName}, ${email}, ${phone}, ${country}, ${productId}, ${productTitle},
        'Whop', 'PENDING', 'pending', ${baseUsd}, ${netUsd},
        ${appliedPromoCode}, ${affiliateName}
      )
    `.catch(() => null);

    const whopApiKey = (process.env.WHOP_API_KEY || "").trim();
    const whopCompanyId = (process.env.WHOP_COMPANY_ID || "").trim();

    if (!whopApiKey || !whopCompanyId) {
      return NextResponse.json(
        { ok: false, error: "Whop API credentials are not configured" },
        { status: 500 }
      );
    }

    const whopRes = await fetch("https://api.whop.com/api/v1/checkout_configurations", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${whopApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        account_id: whopCompanyId,
        mode: "payment",
        variant: {
          title: productTitle.slice(0, 30),
          billing_type: "one_time",
          initial_price: netUsd,
          currency: "usd",
          visibility: "quick_link",
        },
        redirect_url: "https://nexus.7z-magic.com/checkout/success",
        checkout_styling:
          theme === "light"
            ? {
                background_color: "#ffffff",
                button_color: "#2563eb",
              }
            : {
                background_color: "#090d16",
                button_color: "#2563eb",
              },
        metadata: {
          order_id: orderId,
          product_id: productId,
          promo_code: appliedPromoCode,
          affiliate_name: affiliateName,
          customer_email: email,
          customer_name: fullName,
          customer_phone: phone,
        },
      }),
    });

    const whopData = await whopRes.json();
    if (!whopRes.ok || !whopData?.id) {
      return NextResponse.json(
        { ok: false, error: whopData?.error?.message || whopData?.message || JSON.stringify(whopData) || "Failed to create Whop checkout session" },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      sessionId: whopData.id,
      planId: whopData?.plan?.id || whopData?.variant?.id || whopData?.plan_id || whopData?.variant_id || "",
      purchaseUrl: whopData.purchase_url || "",
      netUsd,
      discountUsd,
      appliedPromoCode,
      orderId,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to create checkout session";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
