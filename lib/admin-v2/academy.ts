import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { CourseSchema, LessonSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();

    const courses = await sql`
      SELECT * FROM academy_courses ORDER BY created_at DESC;
    `;

    const lessons = await sql`
      SELECT * FROM academy_lessons ORDER BY course_id, module_order, lesson_order;
    `;

    return NextResponse.json({ ok: true, courses, lessons });
  } catch (err: any) {
    console.error("[Academy GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const type = body.type || "lesson"; // 'course' or 'lesson'
    const sql = getDb();

    if (type === "course") {
      const validated = CourseSchema.parse(body.data);
      const targetCourseId = body.courseId;

      let existing = [];
      if (targetCourseId) {
        existing = await sql`SELECT id, slug FROM academy_courses WHERE id = ${targetCourseId};`;
      } else {
        existing = await sql`SELECT id, slug FROM academy_courses WHERE slug = ${validated.slug};`;
      }

      let courseId: string;
      if (existing.length > 0) {
        courseId = existing[0].id;
        await sql`
          UPDATE academy_courses
          SET 
            slug = ${validated.slug},
            title_ar = ${validated.titleAr},
            title_en = ${validated.titleEn},
            description_ar = ${validated.descriptionAr},
            description_en = ${validated.descriptionEn},
            price_usd = ${validated.priceUsd},
            storage_source_type = ${validated.storageSourceType},
            drive_folder_url = ${validated.driveFolderUrl || null},
            is_published = ${validated.isPublished}
          WHERE id = ${courseId};
        `;
      } else {
        const res = await sql`
          INSERT INTO academy_courses (
            slug, title_ar, title_en, description_ar, description_en,
            price_usd, storage_source_type, drive_folder_url, is_published
          ) VALUES (
            ${validated.slug}, ${validated.titleAr}, ${validated.titleEn},
            ${validated.descriptionAr}, ${validated.descriptionEn},
            ${validated.priceUsd}, ${validated.storageSourceType},
            ${validated.driveFolderUrl || null}, ${validated.isPublished}
          )
          RETURNING id;
        `;
        courseId = res[0].id;
      }

      // Sync to Marketplace Catalog if toggle enabled
      if (validated.alsoListInMarketplace) {
        await sql`
          INSERT INTO marketplace_products (
            id, aliases, category, type, price_usd, capacity,
            name_en, name_ar, delivery_note_en, delivery_note_ar,
            whop_url, is_active, updated_at
          ) VALUES (
            ${validated.slug},
            '[]'::jsonb,
            'academy',
            'course',
            ${validated.priceUsd},
            500,
            ${validated.titleEn},
            ${validated.titleAr},
            'Course access activated in Nexus Academy upon registration and payment verification.',
            'تفعيل الوصول للدورة في منصة 7Z Nexus فور إتمام التسجيل ومراجعة الدفع.',
            ${validated.whopUrl || null},
            ${validated.isPublished},
            NOW()
          )
          ON CONFLICT (id) DO UPDATE SET
            price_usd = EXCLUDED.price_usd,
            name_en = EXCLUDED.name_en,
            name_ar = EXCLUDED.name_ar,
            whop_url = COALESCE(EXCLUDED.whop_url, marketplace_products.whop_url),
            is_active = EXCLUDED.is_active,
            updated_at = NOW();
        `;
      }

      await logAdminAction({
        actor_id: actorId,
        action: existing.length > 0 ? "UPDATE_ACADEMY_COURSE" : "CREATE_ACADEMY_COURSE",
        target_table: "academy_courses",
        target_id: courseId,
        after_json: validated
      });

      return NextResponse.json({ ok: true, message: `Course '${validated.titleEn}' saved successfully.`, courseId });
    }

    // Otherwise, create or update lesson
    const validated = LessonSchema.parse(body.data);
    const lessonId = body.lessonId;

    if (lessonId) {
      // Update lesson
      await sql`
        UPDATE academy_lessons
        SET 
          course_id = ${validated.courseId},
          module_order = ${validated.moduleOrder},
          module_title = ${validated.moduleTitle},
          lesson_order = ${validated.lessonOrder},
          title_ar = ${validated.titleAr},
          title_en = ${validated.titleEn},
          description_en = ${validated.descriptionEn},
          description_ar = ${validated.descriptionAr},
          summary = ${validated.summary},
          source_type = ${validated.sourceType},
          source_id = ${validated.sourceId},
          duration_label = ${validated.durationLabel},
          resources_json = ${JSON.stringify(validated.resourcesJson)}::jsonb,
          captions_json = ${JSON.stringify(validated.captionsJson)}::jsonb,
          is_free_preview = ${validated.isFreePreview}
        WHERE id = ${lessonId};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "UPDATE_ACADEMY_LESSON",
        target_table: "academy_lessons",
        target_id: lessonId,
        after_json: validated
      });

      return NextResponse.json({ ok: true, message: `Lesson '${validated.titleEn}' updated.` });
    } else {
      // Insert new lesson
      const res = await sql`
        INSERT INTO academy_lessons (
          course_id, module_order, module_title, lesson_order,
          title_ar, title_en, description_en, description_ar, summary, source_type, source_id,
          duration_label, resources_json, captions_json, is_free_preview
        ) VALUES (
          ${validated.courseId}, ${validated.moduleOrder}, ${validated.moduleTitle}, ${validated.lessonOrder},
          ${validated.titleAr}, ${validated.titleEn}, ${validated.descriptionEn}, ${validated.descriptionAr}, ${validated.summary}, ${validated.sourceType}, ${validated.sourceId},
          ${validated.durationLabel}, ${JSON.stringify(validated.resourcesJson)}::jsonb, ${JSON.stringify(validated.captionsJson)}::jsonb, ${validated.isFreePreview}
        )
        RETURNING id;
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "CREATE_ACADEMY_LESSON",
        target_table: "academy_lessons",
        target_id: res[0].id,
        after_json: validated
      });

      return NextResponse.json({ ok: true, message: `Lesson '${validated.titleEn}' created.`, lessonId: res[0].id });
    }
  } catch (err: any) {
    console.error("[Academy POST error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const { searchParams } = new URL(req.url);
    const lessonId = searchParams.get("lessonId");
    const courseId = searchParams.get("courseId");

    const sql = getDb();

    if (lessonId) {
      await sql`DELETE FROM academy_lessons WHERE id = ${lessonId};`;
      await logAdminAction({
        actor_id: actorId,
        action: "DELETE_ACADEMY_LESSON",
        target_table: "academy_lessons",
        target_id: lessonId
      });
      return NextResponse.json({ ok: true, message: "Lesson deleted successfully." });
    }

    if (courseId) {
      // Check enrollments before deleting course
      const enrollments = await sql`
        SELECT COUNT(*) as count FROM student_course_enrollments WHERE course_id = ${courseId};
      `;
      const count = parseInt(enrollments[0]?.count || "0");
      if (count > 0) {
        return NextResponse.json({
          ok: false,
          error: `Cannot delete course: ${count} student enrollment(s) exist. Unpublish it instead.`
        }, { status: 409 });
      }

      // Deactivate from marketplace_products if linked
      const targetCourses = await sql`SELECT slug FROM academy_courses WHERE id = ${courseId};`;
      if (targetCourses.length > 0) {
        await sql`UPDATE marketplace_products SET is_active = FALSE, updated_at = NOW() WHERE id = ${targetCourses[0].slug};`;
      }

      await sql`DELETE FROM academy_lessons WHERE course_id = ${courseId};`;
      await sql`DELETE FROM academy_courses WHERE id = ${courseId};`;
      await logAdminAction({
        actor_id: actorId,
        action: "DELETE_ACADEMY_COURSE",
        target_table: "academy_courses",
        target_id: courseId
      });
      return NextResponse.json({ ok: true, message: "Course deleted successfully." });
    }

    return NextResponse.json({ ok: false, error: "Missing lessonId or courseId." }, { status: 400 });
  } catch (err: any) {
    console.error("[Academy DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
