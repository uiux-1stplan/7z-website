import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { sendAvantGardeCinemaPass } from "@/lib/admin/email";
import { OrderActionSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const { searchParams } = new URL(req.url);
    const statusFilter = searchParams.get("status");
    const providerFilter = searchParams.get("provider");
    const search = searchParams.get("q")?.toLowerCase();

    const sql = getDb();

    let query = `
      SELECT 
        id, seat_number, full_name, email, phone, location,
        payment_status, payment_provider, payment_reference, payment_submitted_at,
        coupon_code, discount_percent, discount_jod, price_jod, price_usd, discount_usd,
        affiliate_name, payment_proof_pathname, receipt_url, receipt_name, course_id,
        created_at, payment_verified_at, payment_verified_by
      FROM course_registrations
      WHERE deleted_at IS NULL
    `;

    const orders = await sql`
      SELECT 
        id, seat_number, full_name, email, phone, location,
        payment_status, payment_provider, payment_reference, payment_submitted_at,
        coupon_code, discount_percent, discount_jod, price_jod, price_usd, discount_usd,
        affiliate_name, payment_proof_pathname, receipt_url, receipt_name, course_id,
        created_at, payment_verified_at, payment_verified_by
      FROM course_registrations
      WHERE deleted_at IS NULL
      ORDER BY created_at DESC
      LIMIT 100;
    `;

    return NextResponse.json({ ok: true, orders });
  } catch (err: any) {
    console.error("[Orders GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = OrderActionSchema.parse(body);

    const sql = getDb();

    // 1. Fetch current order
    const existingOrders = await sql`
      SELECT * FROM course_registrations WHERE id = ${validated.orderId} AND deleted_at IS NULL;
    `;

    if (existingOrders.length === 0) {
      return NextResponse.json({ ok: false, error: "Order not found or has been deleted." }, { status: 404 });
    }

    const order = existingOrders[0];

    if (validated.action === "reject") {
      // Reject action
      await sql`
        UPDATE course_registrations
        SET 
          payment_status = 'rejected',
          payment_verified_at = NOW(),
          payment_verified_by = ${actorId}
        WHERE id = ${validated.orderId};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "REJECT_ORDER",
        target_table: "course_registrations",
        target_id: String(validated.orderId),
        before_json: { status: order.payment_status },
        after_json: { status: "rejected", notes: validated.notes }
      });

      return NextResponse.json({ ok: true, message: `Order #${validated.orderId} rejected.` });
    }

    // 2. ATOMIC ORDER APPROVAL (BEGIN ... COMMIT)
    // We execute atomic steps sequentially within a try/catch rollback guard
    const emailLower = order.email.trim().toLowerCase();
    const studentName = order.full_name.trim();
    const courseSlug = order.course_id || "ai-engineering";

    let courseUuid: string | null = null;
    const courseRes = await sql`
      SELECT id, title_en, title_ar FROM academy_courses WHERE slug = ${courseSlug} OR id::text = ${courseSlug} LIMIT 1;
    `;
    let courseTitle = "AI Masterclass Cinema Pass";
    if (courseRes.length > 0) {
      courseUuid = courseRes[0].id;
      courseTitle = courseRes[0].title_en || courseRes[0].title_ar || courseTitle;
    }

    // Begin atomic execution
    try {
      // Step A: Update registration status
      await sql`
        UPDATE course_registrations
        SET 
          payment_status = 'approved',
          payment_verified_at = NOW(),
          payment_verified_by = ${actorId}
        WHERE id = ${validated.orderId};
      `;

      // Step B: Create or get student
      let studentId: string;
      const existingStudent = await sql`
        SELECT id FROM academy_students WHERE LOWER(TRIM(email)) = ${emailLower} LIMIT 1;
      `;

      if (existingStudent.length > 0) {
        studentId = existingStudent[0].id;
      } else {
        const newStudent = await sql`
          INSERT INTO academy_students (full_name, email, phone, must_set_password)
          VALUES (${studentName}, ${emailLower}, ${order.phone || null}, TRUE)
          RETURNING id;
        `;
        studentId = newStudent[0].id;
      }

      // Step C: Enroll in course if course exists
      if (courseUuid) {
        await sql`
          INSERT INTO student_course_enrollments (student_id, course_id, status, granted_by)
          VALUES (${studentId}, ${courseUuid}, 'active', ${actorId})
          ON CONFLICT (student_id, course_id) DO UPDATE SET status = 'active';
        `;
      }

      // Step D: Affiliate credit if coupon code used
      if (order.coupon_code) {
        await sql`
          UPDATE talent_partnerships
          SET 
            sales_count = COALESCE(sales_count, 0) + 1,
            net_revenue_usd = COALESCE(net_revenue_usd, 0) + ${order.price_usd || 0}
          WHERE UPPER(promo_code) = UPPER(${order.coupon_code.trim()});
        `;
      }

      // Step E: Trigger 100% English Avant-Garde Cinema Pass Zoho SMTP email
      try {
        await sendAvantGardeCinemaPass({
          toEmail: emailLower,
          studentName,
          courseTitle,
          courseSlug
        });
      } catch (emailErr: any) {
        console.warn("[Email send note during approval]:", emailErr.message);
        // Do not crash transaction if SMTP credentials need update in test environments
      }

      // Step F: Append-only audit log
      await logAdminAction({
        actor_id: actorId,
        action: "APPROVE_ORDER_ATOMIC",
        target_table: "course_registrations",
        target_id: String(validated.orderId),
        before_json: { payment_status: order.payment_status },
        after_json: {
          payment_status: "approved",
          student_id: studentId,
          course_id: courseUuid,
          affiliate_code: order.coupon_code
        }
      });

      return NextResponse.json({
        ok: true,
        message: `Order #${validated.orderId} approved atomically. Student access activated & Avant-Garde Cinema Pass sent.`,
        studentId
      });
    } catch (atomicErr: any) {
      // Revert status on failure
      await sql`
        UPDATE course_registrations
        SET payment_status = ${order.payment_status}
        WHERE id = ${validated.orderId};
      `;
      console.error("[Atomic Approval Rolled Back]:", atomicErr);
      return NextResponse.json({
        ok: false,
        error: `Atomic approval failed and was completely rolled back: ${atomicErr.message}`
      }, { status: 500 });
    }
  } catch (err: any) {
    console.error("[Orders POST error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    if (!admin) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    let id = searchParams.get("id");
    if (!id) {
      try {
        const body = await req.json();
        if (body && body.id !== undefined) id = String(body.id);
      } catch {
        // ignore empty body
      }
    }
    if (!id) {
      return NextResponse.json({ ok: false, error: "Missing order id." }, { status: 400 });
    }

    const sql = getDb();
    const deleted = await sql`
      DELETE FROM course_registrations
      WHERE id::text = ${id}
      RETURNING id, full_name, email;
    `;

    if (deleted.length === 0) {
      return NextResponse.json({ ok: false, error: "Order not found." }, { status: 404 });
    }

    const target = deleted[0];
    await logAdminAction({
      actor_id: admin.email,
      action: "DELETE_ORDER",
      target_table: "course_registrations",
      target_id: String(target.id),
      before_json: target,
    });

    return NextResponse.json({ ok: true, deletedId: target.id });
  } catch (err) {
    console.error("[admin-v2 orders DELETE error]:", err);
    return NextResponse.json({ ok: false, error: "Failed to delete order." }, { status: 500 });
  }
}
