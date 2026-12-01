import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { TalentActionSchema } from "@/lib/admin/schemas";
import { sendTalentWelcomeEmail } from "@/lib/admin/email";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const { searchParams } = new URL(req.url);
    const sql = getDb();

    // Check CSV export
    if (searchParams.get("export") === "csv") {
      const partners = await sql`
        SELECT full_name, email, whatsapp, social_handle, promo_code, sales_count, net_revenue_usd, commission_rate, status, created_at
        FROM talent_partnerships
        ORDER BY sales_count DESC;
      `;

      let csv = "Full Name,Email,WhatsApp,Handle,Promo Code,Sales Count,Net Revenue USD,Commission Rate,Estimated Payout USD,Status,Joined\n";
      for (const p of partners) {
        const rate = (p.sales_count || 0) > 250 ? 25 : (p.commission_rate || 20);
        const payout = (((p.net_revenue_usd || 0) * rate) / 100).toFixed(2);
        csv += `"${p.full_name}","${p.email}","${p.whatsapp}","${p.social_handle}","${p.promo_code}",${p.sales_count || 0},${p.net_revenue_usd || 0},${rate}%,$${payout},"${p.status}","${new Date(p.created_at).toISOString().split("T")[0]}"\n`;
      }

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="7Z_Talent_Payouts_${new Date().toISOString().split("T")[0]}.csv"`
        }
      });
    }

    const partners = await sql`
      SELECT 
        id, full_name, role, email, whatsapp, social_handle, promo_code, notes,
        status, commission_rate, sales_count, net_revenue_usd, total_payout_usd,
        created_at
      FROM talent_partnerships
      ORDER BY created_at DESC;
    `;

    return NextResponse.json({ ok: true, partners });
  } catch (err: any) {
    console.error("[Talent GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = TalentActionSchema.parse(body);
    const sql = getDb();

    const existing = await sql`
      SELECT * FROM talent_partnerships WHERE id = ${validated.applicationId};
    `;

    if (existing.length === 0) {
      return NextResponse.json({ ok: false, error: "Application not found." }, { status: 404 });
    }

    const app = existing[0];

    if (validated.action === "reject") {
      await sql`
        UPDATE talent_partnerships
        SET status = 'REJECTED'
        WHERE id = ${validated.applicationId};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "REJECT_TALENT_PARTNER",
        target_table: "talent_partnerships",
        target_id: String(validated.applicationId),
        before_json: { status: app.status },
        after_json: { status: "REJECTED" }
      });

      return NextResponse.json({ ok: true, message: `Application for '${app.full_name}' rejected.` });
    }

    // Approve Partner
    const promoCode = (validated.customPromoCode || app.promo_code || `${app.full_name.split(" ")[0].toUpperCase()}15`).trim().toUpperCase();
    const commissionRate = (app.sales_count || 0) > 250 ? 25 : validated.commissionRate || 20;

    // 1. Update talent_partnerships
    await sql`
      UPDATE talent_partnerships
      SET 
        status = 'APPROVED',
        promo_code = ${promoCode},
        commission_rate = ${commissionRate}
      WHERE id = ${validated.applicationId};
    `;

    // 2. Insert or update promo code in course_discount_codes (15% VIP discount)
    await sql`
      INSERT INTO course_discount_codes (
        code, discount_percent, discount_type, commission_percent, affiliate_name, status, max_redemptions
      ) VALUES (
        ${promoCode}, 15, 'percentage', ${commissionRate}, ${app.full_name}, 'active', 500
      )
      ON CONFLICT (code) DO UPDATE SET
        discount_percent = 15,
        commission_percent = ${commissionRate},
        affiliate_name = ${app.full_name},
        status = 'active';
    `;

    await logAdminAction({
      actor_id: actorId,
      action: "APPROVE_TALENT_PARTNER",
      target_table: "talent_partnerships",
      target_id: String(validated.applicationId),
      before_json: { status: app.status },
      after_json: {
        status: "APPROVED",
        promo_code: promoCode,
        commission_rate: commissionRate,
        discount_percent: 15
      }
    });

    if (app.email) {
      try {
        await sendTalentWelcomeEmail({
          toEmail: app.email,
          partnerName: app.full_name,
          promoCode,
          commissionRate
        });
      } catch (emailErr) {
        console.error("[Talent welcome email error]:", emailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      message: `Partner '${app.full_name}' approved. 15% VIP code '${promoCode}' activated with ${commissionRate}% net commission.`
    });
  } catch (err: any) {
    console.error("[Talent POST error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}
