import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { StudentUpdateSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();

    const students = await sql`
      SELECT 
        s.id, s.full_name, s.email, s.phone, s.must_set_password,
        s.active_session_token, s.last_ip, s.last_login_at, s.created_at,
        COALESCE(
          json_agg(
            DISTINCT jsonb_build_object('course_id', e.course_id, 'status', e.status, 'enrolled_at', e.enrolled_at)
          ) FILTER (WHERE e.id IS NOT NULL),
          '[]'
        ) as enrollments,
        COUNT(DISTINCT p.id) as completed_lessons_count
      FROM academy_students s
      LEFT JOIN student_course_enrollments e ON e.student_id = s.id
      LEFT JOIN student_lesson_progress p ON p.student_id = s.id AND p.completed = TRUE
      GROUP BY s.id
      ORDER BY s.created_at DESC
      LIMIT 200;
    `;

    const allCourses = await sql`
      SELECT id, slug, title_en FROM academy_courses ORDER BY title_en ASC;
    `;

    return NextResponse.json({ ok: true, students, allCourses });
  } catch (err: any) {
    console.error("[Students GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = StudentUpdateSchema.parse(body);
    const sql = getDb();

    // 1. Update basic info
    await sql`
      UPDATE academy_students
      SET 
        full_name = ${validated.fullName},
        email = ${validated.email.trim().toLowerCase()},
        phone = ${validated.phone || null}
      WHERE id = ${validated.studentId};
    `;

    // 2. Clear active session token if requested (Single-Session Lock reset)
    if (validated.resetSession) {
      await sql`
        UPDATE academy_students
        SET active_session_token = NULL
        WHERE id = ${validated.studentId};
      `;
    }

    // 3. Sync course enrollments
    // Active courses passed in validated.courseIds
    if (Array.isArray(validated.courseIds)) {
      const activeIds = validated.courseIds.length > 0 ? validated.courseIds : ["00000000-0000-0000-0000-000000000000"];
      // First revoke existing enrollments not in courseIds
      await sql`
        UPDATE student_course_enrollments
        SET status = 'suspended'
        WHERE student_id = ${validated.studentId}
        AND NOT (course_id = ANY(${activeIds}));
      `;

      // Insert or reactivate granted courses
      for (const courseId of validated.courseIds) {
        await sql`
          INSERT INTO student_course_enrollments (student_id, course_id, status, granted_by)
          VALUES (${validated.studentId}, ${courseId}, 'active', ${actorId})
          ON CONFLICT (student_id, course_id) DO UPDATE SET status = 'active';
        `;
      }
    }

    await logAdminAction({
      actor_id: actorId,
      action: "UPDATE_STUDENT_ACCESS",
      target_table: "academy_students",
      target_id: validated.studentId,
      after_json: validated
    });

    return NextResponse.json({ ok: true, message: `Student '${validated.fullName}' access matrix updated.` });
  } catch (err: any) {
    console.error("[Students POST error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}
