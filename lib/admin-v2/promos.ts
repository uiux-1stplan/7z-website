import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { PromoCodeSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();

    const codes = await sql`
      SELECT 
        d.id, d.code, d.affiliate_name, d.discount_percent, d.discount_amount,
        d.discount_type, d.commission_percent, d.status, d.max_redemptions,
        d.expires_at, d.created_at,
        COUNT(r.id) as redemption_count
      FROM course_discount_codes d
      LEFT JOIN course_registrations r ON UPPER(TRIM(r.coupon_code)) = UPPER(TRIM(d.code)) AND r.deleted_at IS NULL
      GROUP BY d.id
      ORDER BY d.created_at DESC;
    `;

    return NextResponse.json({ ok: true, codes });
  } catch (err: any) {
    console.error("[Promos GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = PromoCodeSchema.parse(body);
    const upperCode = validated.code.trim().toUpperCase();

    const sql = getDb();

    // Check uniqueness
    const existing = await sql`
      SELECT id FROM course_discount_codes WHERE UPPER(code) = ${upperCode};
    `;

    if (existing.length > 0) {
      return NextResponse.json({ ok: false, error: `Promo code '${upperCode}' already exists.` }, { status: 409 });
    }

    const inserted = await sql`
      INSERT INTO course_discount_codes (
        code, discount_percent, discount_amount, discount_type,
        commission_percent, affiliate_name, max_redemptions, expires_at, status
      ) VALUES (
        ${upperCode},
        ${validated.discountPercent},
        ${validated.discountAmount},
        ${validated.discountType},
        ${validated.commissionPercent},
        ${validated.affiliateName || 'Direct'},
        ${validated.maxRedemptions},
        ${validated.expiresAt ? new Date(validated.expiresAt) : null},
        ${validated.status}
      )
      RETURNING id, code;
    `;

    await logAdminAction({
      actor_id: actorId,
      action: "CREATE_PROMO_CODE",
      target_table: "course_discount_codes",
      target_id: String(inserted[0].id),
      after_json: validated
    });

    return NextResponse.json({ ok: true, message: `Promo code '${upperCode}' created successfully.` });
  } catch (err: any) {
    console.error("[Promos POST error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const { id, status, maxRedemptions, expiresAt } = body;

    if (!id) {
      return NextResponse.json({ ok: false, error: "Promo code ID required." }, { status: 400 });
    }

    const sql = getDb();

    await sql`
      UPDATE course_discount_codes
      SET 
        status = COALESCE(${status}, status),
        max_redemptions = COALESCE(${maxRedemptions}, max_redemptions),
        expires_at = ${expiresAt ? new Date(expiresAt) : null},
        updated_at = NOW()
      WHERE id = ${id};
    `;

    await logAdminAction({
      actor_id: actorId,
      action: "UPDATE_PROMO_CODE",
      target_table: "course_discount_codes",
      target_id: String(id),
      after_json: { status, maxRedemptions, expiresAt }
    });

    return NextResponse.json({ ok: true, message: "Promo code updated successfully." });
  } catch (err: any) {
    console.error("[Promos PUT error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ ok: false, error: "Promo code ID required." }, { status: 400 });
    }

    const sql = getDb();
    const codeRows = await sql`SELECT code FROM course_discount_codes WHERE id = ${id};`;
    if (codeRows.length === 0) {
      return NextResponse.json({ ok: false, error: "Promo code not found." }, { status: 404 });
    }
    const codeName = codeRows[0].code;

    // Track in deleted_discount_codes
    await sql`
      INSERT INTO deleted_discount_codes (code, deleted_at, deleted_by)
      VALUES (${codeName}, NOW(), ${actorId})
      ON CONFLICT DO NOTHING;
    `;

    // Remove from active discount codes table
    await sql`DELETE FROM course_discount_codes WHERE id = ${id};`;

    await logAdminAction({
      actor_id: actorId,
      action: "DELETE_PROMO_CODE",
      target_table: "course_discount_codes",
      target_id: String(id),
      before_json: { code: codeName }
    });

    return NextResponse.json({ ok: true, message: `Promo code '${codeName}' deleted.` });
  } catch (err: any) {
    console.error("[Promos DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
