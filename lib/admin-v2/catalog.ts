import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { CatalogProductSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();
    const products = await sql`
      SELECT * FROM marketplace_products
      WHERE id != 'acc-mass-dist'
      ORDER BY category ASC, price_usd DESC;
    `;
    return NextResponse.json({ ok: true, products });
  } catch (err: any) {
    console.error("[Catalog GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = CatalogProductSchema.parse(body);

    const sql = getDb();

    const existing = await sql`
      SELECT * FROM marketplace_products WHERE id = ${validated.id};
    `;

    if (existing.length === 0) {
      return NextResponse.json({ ok: false, error: "Product not found." }, { status: 404 });
    }

    const before = existing[0];

    await sql`
      UPDATE marketplace_products
      SET 
        name_en = ${validated.nameEn},
        name_ar = ${validated.nameAr},
        price_usd = ${validated.priceUsd},
        original_price_usd = ${validated.originalPriceUsd || null},
        capacity = ${validated.capacity},
        is_active = ${validated.isActive},
        whop_url = ${validated.whopUrl || null},
        delivery_note_en = ${validated.deliveryNoteEn || null},
        delivery_note_ar = ${validated.deliveryNoteAr || null},
        updated_at = NOW()
      WHERE id = ${validated.id};
    `;

    await logAdminAction({
      actor_id: actorId,
      action: "UPDATE_CATALOG_PRODUCT",
      target_table: "marketplace_products",
      target_id: validated.id,
      before_json: before,
      after_json: validated
    });

    return NextResponse.json({ ok: true, message: `Product '${validated.nameEn}' updated successfully.` });
  } catch (err: any) {
    console.error("[Catalog PUT error]:", err);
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
      return NextResponse.json({ ok: false, error: "Product ID is required." }, { status: 400 });
    }

    const sql = getDb();

    // Check if any registrations or enrollments exist for this course/product
    const existingOrders = await sql`
      SELECT COUNT(*) as count FROM course_registrations WHERE course_id = ${id} AND deleted_at IS NULL;
    `;

    const count = parseInt(existingOrders[0]?.count || "0");
    if (count > 0) {
      return NextResponse.json({
        ok: false,
        error: `Cannot delete product '${id}': ${count} student order(s) exist. Please set status to 'Archived' instead.`
      }, { status: 409 });
    }

    await sql`DELETE FROM marketplace_products WHERE id = ${id};`;

    await logAdminAction({
      actor_id: actorId,
      action: "DELETE_CATALOG_PRODUCT",
      target_table: "marketplace_products",
      target_id: id
    });

    return NextResponse.json({ ok: true, message: `Product '${id}' deleted successfully.` });
  } catch (err: any) {
    console.error("[Catalog DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
