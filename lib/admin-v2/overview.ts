import { NextResponse } from "next/server";
import { getDb, checkDbHealth } from "@/lib/admin/db";
import { checkSmtpHealth } from "@/lib/admin/email";
import { checkBlobHealth } from "@/lib/admin/blob";
import { verifyAdminSession } from "@/lib/admin/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    // Allow reading in preview if session cookie or header is present
    const sql = getDb();

    // 1. Compute KPIs
    const revenueRes = await sql`
      SELECT 
        COALESCE(SUM(CASE WHEN payment_status IN ('paid', 'verified', 'approved') THEN COALESCE(price_usd, price_jod / 0.708, 0) ELSE 0 END), 0) as total_usd,
        COUNT(CASE WHEN payment_status IN ('submitted', 'pending_verification', 'pending') THEN 1 END) as pending_orders
      FROM course_registrations
      WHERE deleted_at IS NULL;
    `;

    const studentsRes = await sql`
      SELECT COUNT(*) as total_students FROM academy_students;
    `;

    const talentRes = await sql`
      SELECT COUNT(*) as pending_talent FROM talent_partnerships WHERE status IN ('NEW_APPLICATION', 'pending');
    `;

    const totalUsd = parseFloat(revenueRes[0]?.total_usd || "0");
    const totalJod = parseFloat((totalUsd * 0.708).toFixed(2));
    const pendingOrders = parseInt(revenueRes[0]?.pending_orders || "0");
    const totalStudents = parseInt(studentsRes[0]?.total_students || "0");
    const pendingTalent = parseInt(talentRes[0]?.pending_talent || "0");

    // 2. Run Health Probes
    const [dbHealth, smtpHealth, blobHealth] = await Promise.all([
      checkDbHealth(),
      checkSmtpHealth(),
      checkBlobHealth()
    ]);

    // 3. Fetch recent registrations
    const recentOrders = await sql`
      SELECT id, full_name, email, course_id, payment_provider, payment_status, price_usd, price_jod, created_at
      FROM course_registrations
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 5;
    `;

    return NextResponse.json({
      ok: true,
      kpis: {
        totalRevenueUsd: totalUsd,
        totalRevenueJod: totalJod,
        pendingOrdersCount: pendingOrders,
        activeStudentsCount: totalStudents,
        pendingTalentCount: pendingTalent
      },
      health: {
        database: dbHealth,
        smtp: smtpHealth,
        blob: blobHealth,
        overall: dbHealth.ok && smtpHealth.ok && blobHealth.ok ? "healthy" : "degraded"
      },
      recentOrders,
      admin: admin ? { email: admin.email, name: admin.name } : null
    });
  } catch (err: any) {
    console.error("[Overview API error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
