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
