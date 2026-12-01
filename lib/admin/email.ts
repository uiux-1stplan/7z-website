import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.ZOHO_SMTP_HOST || "smtp.zoho.com";
  const user = process.env.ZOHO_SMTP_USER || "creative@7z-magic.com";
  const pass = process.env.ZOHO_SMTP_APP_PASSWORD;

  if (!pass) {
    throw new Error("ZOHO_SMTP_APP_PASSWORD is not set in environment.");
  }

  return nodemailer.createTransport({
    host,
    port: 465,
    secure: true,
    auth: { user, pass }
  });
}

export async function checkSmtpHealth(): Promise<{ ok: boolean; latencyMs: number; error?: string }> {
  const start = Date.now();
  try {
    const transporter = getTransporter();
    await transporter.verify();
    return { ok: true, latencyMs: Date.now() - start };
  } catch (err: any) {
    return { ok: false, latencyMs: Date.now() - start, error: err.message };
  }
}

export async function sendAvantGardeCinemaPass(params: {
  toEmail: string;
  studentName: string;
  courseTitle: string;
  courseSlug: string;
  activationToken?: string;
}): Promise<void> {
  const transporter = getTransporter();
  const fromUser = process.env.ZOHO_SMTP_USER || "creative@7z-magic.com";

  const accessUrl = `https://nexus.7z-magic.com/student-access`;
  const subject = `7Z Nexus — Your Avant-Garde Cinema Pass has been Approved & Activated`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #090A0C; color: #FFFFFF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #090A0C; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="background-color: #111316; border: 1px solid #1E293B; border-radius: 16px; overflow: hidden; box-shadow: 0 20px 50px rgba(0,0,0,0.8);">
          <!-- Header -->
          <tr>
            <td style="padding: 36px 40px 24px; text-align: center; border-bottom: 1px solid #1E293B;">
              <span style="display: inline-block; padding: 4px 14px; background-color: rgba(37,99,235,0.15); border: 1px solid #2563EB; border-radius: 9999px; color: #38BDF8; font-size: 11px; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; margin-bottom: 16px;">
                AVANT-GARDE CINEMA PASS · OFFICIAL CONFIRMATION
              </span>
              <h1 style="margin: 12px 0 0; font-size: 24px; font-weight: 800; color: #FFFFFF; letter-spacing: -0.02em;">
                7Z NEXUS ACADEMY
              </h1>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding: 40px; color: #94A3B8; font-size: 15px; line-height: 1.7;">
              <p style="margin: 0 0 20px; color: #FFFFFF; font-size: 17px; font-weight: 600;">
                Dear ${params.studentName},
              </p>
              <p style="margin: 0 0 20px;">
                Your enrollment payment has been verified and your admission pass for <strong style="color: #38BDF8;">${params.courseTitle}</strong> is now officially unlocked.
              </p>
              <div style="background-color: #0F172A; border: 1px solid #1E293B; border-radius: 12px; padding: 24px; margin: 28px 0; text-align: center;">
                <p style="margin: 0 0 8px; font-size: 12px; font-weight: 700; color: #38BDF8; text-transform: uppercase; letter-spacing: 0.08em;">
                  Course Studio Access
                </p>
                <p style="margin: 0 0 18px; font-size: 14px; color: #FFFFFF;">
                  Student Portal: <strong style="color: #38BDF8;">nexus.7z-magic.com/student-access</strong><br>
                  Registered Email: <strong style="color: #FFFFFF;">${params.toEmail}</strong>
                </p>
                <a href="${accessUrl}" style="display: inline-block; background-color: #2563EB; color: #FFFFFF; text-decoration: none; padding: 14px 32px; border-radius: 9999px; font-size: 14px; font-weight: 700; letter-spacing: 0.02em; box-shadow: 0 4px 14px rgba(37,99,235,0.4);">
                  Enter 7Z Nexus Studio →
                </a>
              </div>
              <p style="margin: 0 0 12px; font-size: 13px; color: #64748B;">
                Note: 7Z Nexus enforces Single-Session Lock protection and Forensic Watermarking for proprietary academic content.
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding: 24px 40px; background-color: #090A0C; border-top: 1px solid #1E293B; text-align: center; color: #64748B; font-size: 12px;">
              © ${new Date().getFullYear()} 7Z Magic. All rights reserved. | Executive Support: creative@7z-magic.com
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `;

  await transporter.sendMail({
    from: `"7Z Nexus" <${fromUser}>`,
    to: params.toEmail,
    subject,
    html
  });
}

export async function sendTalentWelcomeEmail(params: {
  toEmail: string;
  partnerName: string;
  promoCode: string;
  commissionRate: number;
}): Promise<void> {
  const transporter = getTransporter();
  const fromUser = process.env.ZOHO_SMTP_USER || "creative@7z-magic.com";
  const portalUrl = "https://nexus.7z-magic.com/talent-partnership";
  const subject = `7Z Nexus Talent Partnership — Welcome & Your 15% VIP Promo Code (${params.promoCode})`;

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>${subject}</title>
</head>
<body style="margin:0;padding:0;background-color:#090A0C;color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#090A0C;padding:40px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#111316;border:1px solid #1E293B;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:32px 32px 24px;border-bottom:1px solid #1E293B;background:linear-gradient(135deg,#0F172A 0%,#090A0C 100%);">
              <div style="font-size:11px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;color:#38BDF8;margin-bottom:8px;">7Z NEXUS · TALENT PARTNERSHIP</div>
              <h1 style="margin:0;font-size:24px;font-weight:700;color:#FFFFFF;line-height:1.3;">Welcome to the 7Z Nexus Partner Network</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#CBD5E1;">Hi ${params.partnerName},</p>
              <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#CBD5E1;">Your application to the <strong style="color:#FFFFFF;">7Z Nexus Talent &amp; Creator Partnership</strong> has been approved. Your exclusive 15% VIP audience discount code is now active.</p>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#090A0C;border:1px solid #2563EB;border-radius:12px;margin-bottom:24px;">
                <tr>
                  <td style="padding:20px 24px;">
                    <div style="font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#94A3B8;margin-bottom:6px;">YOUR 15% VIP PROMO CODE</div>
                    <div style="font-size:26px;font-weight:800;letter-spacing:0.08em;color:#38BDF8;">${params.promoCode}</div>
                    <div style="margin-top:8px;font-size:13px;color:#94A3B8;">Partner Commission Tier: <strong style="color:#FFFFFF;">${params.commissionRate}%</strong> on net referred sales</div>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#94A3B8;">Share your code across your channels and direct your audience to the 7Z Nexus Hub. Full program terms, payout tiers, and partner resources are available on your partnership portal:</p>
              <a href="${portalUrl}" style="display:inline-block;padding:12px 24px;background-color:#2563EB;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:700;border-radius:8px;">Open Talent Partnership Portal</a>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px;border-top:1px solid #1E293B;font-size:12px;color:#64748B;">
              7Z Magic · 7Z Nexus · <a href="${portalUrl}" style="color:#38BDF8;text-decoration:none;">nexus.7z-magic.com/talent-partnership</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  await transporter.sendMail({
    from: `"7Z Nexus" <${fromUser}>`,
    to: params.toEmail,
    subject,
    html
  });
}
