import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { LeadActionSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const { searchParams } = new URL(req.url);
    const sql = getDb();

    // Check CSV Export
    if (searchParams.get("export") === "csv") {
      const type = searchParams.get("type") || "all";
      let csv = "Type,Name,Email,WhatsApp,Asset/Product,Created At\n";

      if (type === "all" || type === "leads") {
        const leads = await sql`
          SELECT full_name, email, whatsapp, asset_title, created_at FROM marketplace_leads ORDER BY created_at DESC;
        `;
        for (const l of leads) {
          csv += `"Lead Magnet","${l.full_name || ""}","${l.email || ""}","${l.whatsapp || ""}","${l.asset_title || "Vault Resource"}","${new Date(l.created_at).toISOString().split("T")[0]}"\n`;
        }
      }

      if (type === "all" || type === "waitlist") {
        const waitlist = await sql`
          SELECT full_name, email, whatsapp, product_title, created_at FROM marketplace_waitlist ORDER BY created_at DESC;
        `;
        for (const w of waitlist) {
          csv += `"Waitlist","${w.full_name || ""}","${w.email || ""}","${w.whatsapp || ""}","${w.product_title || "Product Waitlist"}","${new Date(w.created_at).toISOString().split("T")[0]}"\n`;
        }
      }

      return new Response(csv, {
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="7Z_Captured_Leads_${new Date().toISOString().split("T")[0]}.csv"`
        }
      });
    }

    const leads = await sql`
      SELECT id, reference, full_name, email, whatsapp, asset_id, asset_title, status, created_at
      FROM marketplace_leads
      ORDER BY created_at DESC
      LIMIT 200;
    `;

    const waitlist = await sql`
      SELECT id, reference, full_name, email, whatsapp, product_id, product_title, discipline, status, created_at
      FROM marketplace_waitlist
      ORDER BY created_at DESC
      LIMIT 200;
    `;

    // Calculate unique email count
    const uniqueEmailsRes = await sql`
      SELECT COUNT(DISTINCT email) as count FROM (
        SELECT email FROM marketplace_leads
        UNION
        SELECT email FROM marketplace_waitlist
      ) as combined;
    `;

    return NextResponse.json({
      ok: true,
      leads,
      waitlist,
      uniqueEmailsCount: parseInt(uniqueEmailsRes[0]?.count || "0")
    });
  } catch (err: any) {
    console.error("[Leads GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function DELETE(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    if (!admin) {
      return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
    }
    const actorId = admin.email;

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");
    const type = searchParams.get("type"); // 'lead' or 'waitlist'

    if (!id || !type) {
      return NextResponse.json({ ok: false, error: "Missing id or type." }, { status: 400 });
    }

    const sql = getDb();

    if (type === "lead") {
      const rows = await sql`SELECT email, full_name FROM marketplace_leads WHERE id = ${id};`;
      if (rows.length > 0) {
        const item = rows[0];
        // Backup to deleted_registrations
        await sql`
          INSERT INTO deleted_registrations (email, full_name, deleted_by, deleted_at, note)
          VALUES (${item.email}, ${item.full_name}, ${actorId}, NOW(), 'Marketplace Lead Magnet capture deleted');
        `;
        await sql`DELETE FROM marketplace_leads WHERE id = ${id};`;

        await logAdminAction({
          actor_id: actorId,
          action: "DELETE_LEAD_MAGNET_ENTRY",
          target_table: "marketplace_leads",
          target_id: String(id),
          before_json: item
        });
      }
    } else if (type === "waitlist") {
      const rows = await sql`SELECT email, full_name FROM marketplace_waitlist WHERE id = ${id};`;
      if (rows.length > 0) {
        const item = rows[0];
        // Backup to deleted_registrations
        await sql`
          INSERT INTO deleted_registrations (email, full_name, deleted_by, deleted_at, note)
          VALUES (${item.email}, ${item.full_name}, ${actorId}, NOW(), 'Marketplace Waitlist entry deleted');
        `;
        await sql`DELETE FROM marketplace_waitlist WHERE id = ${id};`;

        await logAdminAction({
          actor_id: actorId,
          action: "DELETE_WAITLIST_ENTRY",
          target_table: "marketplace_waitlist",
          target_id: String(id),
          before_json: item
        });
      }
    }

    return NextResponse.json({ ok: true, message: `Entry #${id} persistently deleted and backed up in deleted_registrations.` });
  } catch (err: any) {
    console.error("[Leads DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
