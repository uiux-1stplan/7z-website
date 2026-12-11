import { sendZohoMail, sqlClient } from "./course-registration.js";

const RECIPIENT = "creative@7z-magic.com";
const ALLOWED_ORIGINS = new Set([
  "https://7z-magic.com", "https://nexus.7z-magic.com",
  "https://www.7z-magic.com",
  "http://localhost:4173",
  "http://localhost:3000",
  "http://127.0.0.1:4173",
  "http://127.0.0.1:3000"
]);

function setHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin && ALLOWED_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
  }
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
}

function escapeHtml(str) {
  return String(str ?? "—").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function safeHttpUrl(value) {
  try {
    const url = new URL(String(value || ""));
    return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
  } catch {
    return "";
  }
}

async function ensureTable(sql) {
  await sql`CREATE TABLE IF NOT EXISTS talent_partnerships (
    id BIGSERIAL PRIMARY KEY,
    full_name TEXT NOT NULL,
    role TEXT NOT NULL,
    email TEXT NOT NULL,
    whatsapp TEXT NOT NULL,
    social_handle TEXT NOT NULL,
    promo_code TEXT NOT NULL,
    notes TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'NEW_APPLICATION',
    ip_address TEXT DEFAULT '',
    user_agent TEXT DEFAULT '',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
  );`;
}

export default async function handler(req, res) {
  setHeaders(req, res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed. Use POST." });
  }
  if (!ALLOWED_ORIGINS.has(req.headers.origin)) {
    return res.status(403).json({ ok: false, error: "Origin not allowed." });
  }

  try {
    let body = req.body;
    if (typeof body === "string") {
      try {
        body = JSON.parse(body);
      } catch {
        return res.status(400).json({ ok: false, error: "Invalid JSON payload." });
      }
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return res.status(400).json({ ok: false, error: "Invalid application payload." });
    }
    if (JSON.stringify(body).length > 10000) {
      return res.status(413).json({ ok: false, error: "Application payload is too large." });
    }

    const cleanField = (value, max) => String(value ?? "").replace(/[\u0000-\u001f\u007f]/g, " ").trim().slice(0, max);
    const fullName = cleanField(body.fullName || body.talentName, 120);
    const role = cleanField(body.role, 80);
    const email = cleanField(body.email, 254).toLowerCase();
    const whatsapp = cleanField(body.whatsapp || body.phone, 40);
    const socialHandle = cleanField(body.socialHandle || body.channel, 300);
    const promoCode = cleanField(body.promoCode, 40).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const notes = cleanField(body.notes, 2000);

    // Validation
    if (!fullName || fullName.length < 2) {
      return res.status(400).json({ ok: false, error: "Full Name is required (minimum 2 characters)." });
    }
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ ok: false, error: "A valid Email address is required." });
    }
    if (!whatsapp || whatsapp.length < 6) {
      return res.status(400).json({ ok: false, error: "A valid WhatsApp phone number is required." });
    }
    if (!socialHandle || socialHandle.length < 2) {
      return res.status(400).json({ ok: false, error: "Primary Social Handle or Channel URL is required." });
    }
    if (!promoCode || promoCode.length < 2) {
      return res.status(400).json({ ok: false, error: "A preferred 15% VIP Promo Code is required." });
    }

    const forwarded = req.headers["x-forwarded-for"];
    const ip = String(Array.isArray(forwarded) ? forwarded[0] : forwarded || req.socket?.remoteAddress || "").split(",")[0].trim().slice(0, 64);
    const userAgent = cleanField(req.headers["user-agent"], 300);

    // 1. Try to persist into Postgres Database
    let recordId = null;
    try {
      const sql = sqlClient();
      await ensureTable(sql);
      const recent = await sql`SELECT COUNT(*)::int AS count FROM talent_partnerships WHERE created_at > NOW() - INTERVAL '1 hour' AND (LOWER(email) = LOWER(${email}) OR (${ip} <> '' AND ip_address = ${ip}))`;
      if (Number(recent[0]?.count || 0) >= 5) {
        return res.status(429).json({ ok: false, error: "Too many applications. Please retry later." });
      }
      const inserted = await sql`
        INSERT INTO talent_partnerships (
          full_name, role, email, whatsapp, social_handle, promo_code, notes, ip_address, user_agent
        ) VALUES (
          ${fullName}, ${role || "Creator / Influencer"}, ${email}, ${whatsapp}, ${socialHandle}, ${promoCode}, ${notes}, ${String(ip)}, ${String(userAgent)}
        ) RETURNING id;
      `;
      if (inserted && inserted[0]) {
        recordId = inserted[0].id;
      }
    } catch (dbErr) {
      console.warn("[Talent Partnership DB Warning]:", dbErr.message);
      return res.status(503).json({ ok: false, error: "Applications are temporarily unavailable." });
    }

    // 2. Format WhatsApp direct contact link
    const cleanPhone = whatsapp.replace(/\D/g, "");
    const waLink = cleanPhone ? `https://wa.me/${cleanPhone}` : `https://wa.me/`;

    // 3. Prepare Luxury Email Notification to Executive Team
    const submittedAt = new Date().toLocaleString("en-US", {
      timeZone: "Asia/Amman",
      dateStyle: "full",
      timeStyle: "medium"
    });

    const emailSubject = `[7Z Talent Application] ${fullName} · ${role || "Creator"} · VIP Code: ${promoCode}`;
    
    const emailPlain = `7Z MAGIC TALENT & CREATOR PARTNERSHIP APPLICATION
--------------------------------------------------
Full Name: ${fullName}
Role / Capacity: ${role || "Creator / Influencer"}
Email: ${email}
WhatsApp: ${whatsapp}
Primary Social / Channel: ${socialHandle}
Proposed 15% VIP Code: ${promoCode}
Audience / Niche Notes: ${notes || "None provided"}

Direct WhatsApp: ${waLink}
Submitted At: ${submittedAt} (Amman Time)
Application Reference: #${recordId || "PENDING"}
--------------------------------------------------`;

    const emailRow = (label, value, isLink = false, linkHref = "") => `
      <tr>
        <td style="padding:12px 16px;border-bottom:1px solid #1f293d;color:#94a3b8;font-size:13px;width:34%;font-weight:500;">
          ${escapeHtml(label)}
        </td>
        <td style="padding:12px 16px;border-bottom:1px solid #1f293d;color:#f8fafc;font-size:14px;font-weight:600;word-break:break-word;">
          ${(() => { const safeHref = /^mailto:[^?#\s"'<>]+$/i.test(linkHref) ? linkHref : safeHttpUrl(linkHref); return isLink && safeHref ? `<a href="${escapeHtml(safeHref)}" style="color:#38bdf8;text-decoration:none;">${escapeHtml(value)} &rarr;</a>` : escapeHtml(value); })()}
        </td>
      </tr>
    `;

    const emailHtml = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>New 7Z Talent Partnership Application</title>
</head>
<body style="margin:0;padding:32px 16px;background:#030407;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f8fafc;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:680px;margin:0 auto;background:#0a0d16;border:1px solid #2563eb;border-radius:18px;overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.8);">
    <!-- Technology-blue header -->
    <tr>
      <td style="padding:28px 32px;background:linear-gradient(135deg, #101524 0%, #0a0d16 100%);border-bottom:1px solid rgba(56,189,248,0.3);">
        <table width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td>
              <div style="font-size:11px;font-weight:700;letter-spacing:0.18em;color:#38bdf8;text-transform:uppercase;margin-bottom:6px;">7Z MAGIC · TALENT &amp; CREATOR PARTNERSHIP</div>
              <h1 style="margin:0;font-size:22px;color:#ffffff;font-weight:700;letter-spacing:-0.02em;">New Partnership Application</h1>
            </td>
            <td align="right" style="vertical-align:top;">
              <span style="display:inline-block;padding:6px 14px;background:rgba(56,189,248,0.15);border:1px solid #38bdf8;border-radius:9999px;color:#38bdf8;font-size:12px;font-weight:700;">
                20% - 25% NET
              </span>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Applicant Summary Card -->
    <tr>
      <td style="padding:28px 32px 16px;">
        <h2 style="margin:0 0 14px;font-size:15px;color:#cbd5e1;letter-spacing:0.04em;text-transform:uppercase;font-weight:600;">Partner Dossier</h2>
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#0f1524;border:1px solid #1f293d;border-radius:12px;overflow:hidden;">
          ${emailRow("Full / Talent Name", fullName)}
          ${emailRow("Role / Capacity", role || "Creator / Influencer")}
          ${emailRow("Email Address", email, true, `mailto:${email}`)}
          ${emailRow("WhatsApp Phone", whatsapp, true, waLink)}
          ${emailRow("Primary Social / Channel", socialHandle, true, socialHandle.startsWith("http") ? socialHandle : `https://${socialHandle.replace(/^@/, "")}`)}
          ${emailRow("Proposed 15% VIP Code", promoCode)}
          ${emailRow("Audience & Niche Notes", notes || "None provided")}
          ${emailRow("Application Ref", `#${recordId || "NEW-APP"}`)}
          ${emailRow("Submission Timestamp", submittedAt)}
        </table>
      </td>
    </tr>

    <!-- Quick Action Bar -->
    <tr>
      <td style="padding:16px 32px 28px;">
        <table width="100%" cellspacing="0" cellpadding="0">
          <tr>
            <td style="padding-right:8px;">
              <a href="${waLink}" style="display:block;text-align:center;padding:14px 20px;background:#25D366;color:#ffffff;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;">
                Chat on WhatsApp &rarr;
              </a>
            </td>
            <td style="padding-left:8px;">
              <a href="mailto:${email}?subject=7Z%20Magic%20Partnership%20Program%20-%20Welcome%20${encodeURIComponent(fullName)}" style="display:block;text-align:center;padding:14px 20px;background:#38bdf8;color:#030407;border-radius:10px;text-decoration:none;font-weight:700;font-size:14px;">
                Send Welcome Email &rarr;
              </a>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- Footer -->
    <tr>
      <td style="padding:18px 32px;background:#06080e;border-top:1px solid #1a2233;color:#64748b;font-size:12px;text-align:center;line-height:1.6;">
        7Z MAGIC STUDIO · Official Talent &amp; Creator Partnership Program<br>
        Direct partner notification sent to ${RECIPIENT}
      </td>
    </tr>
  </table>
</body>
</html>`;

    // 4. Send Email via Zoho Mail
    try {
      await sendZohoMail({
        subject: emailSubject,
        body: emailPlain,
        html: emailHtml
      });
    } catch (mailErr) {
      console.warn("[Talent Partnership Mail Warning]:", mailErr.message);
    }

    return res.status(200).json({
      ok: true,
      message: "Application submitted successfully.",
      reference: recordId ? `7Z-TP-${recordId}` : `7Z-TP-${Date.now().toString(36).toUpperCase()}`,
      promoCode
    });
  } catch (err) {
    console.error("[Talent Partnership Handler Error]:", err);
    return res.status(500).json({
      ok: false,
      error: "An unexpected error occurred while processing your application. Please try again or contact us directly on WhatsApp."
    });
  }
}
