import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const sql = getDb();
    const products = await sql`
      SELECT id, title, category, price_usd, whop_url, is_active, updated_at
      FROM marketplace_products
      WHERE is_active = true
      ORDER BY id ASC
    `;
    return NextResponse.json(
      { ok: true, products },
      {
        headers: {
          "Cache-Control": "no-store, max-age=0",
        },
      }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Failed to load catalog";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
