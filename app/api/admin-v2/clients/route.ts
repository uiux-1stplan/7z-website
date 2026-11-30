import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import { ClientProjectSchema } from "@/lib/admin/schemas";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();

    const projects = await sql`
      SELECT * FROM client_projects ORDER BY created_at DESC;
    `;

    // Also fetch portal files count
    const files = await sql`
      SELECT id, original_name, content_type, size_bytes, is_active, created_at
      FROM portal_files
      ORDER BY created_at DESC
      LIMIT 20;
    `;

    return NextResponse.json({ ok: true, projects, files });
  } catch (err: any) {
    console.error("[Clients GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const admin = await verifyAdminSession(req);
    const actorId = admin?.email || "admin@7z-magic.com";

    const body = await req.json();
    const validated = ClientProjectSchema.parse(body);
    const sql = getDb();

    if (validated.id) {
      // Update existing project
      await sql`
        UPDATE client_projects
        SET 
          name = ${validated.name},
          client_name = ${validated.clientName},
          initiative_code = ${validated.initiativeCode || null},
          repo_url = ${validated.repoUrl || null},
          domain_url = ${validated.domainUrl || null},
          milestone_status = ${validated.milestoneStatus},
          contract_value_usd = ${validated.contractValueUsd},
          delivery_date = ${validated.deliveryDate ? new Date(validated.deliveryDate) : null},
          notes = ${validated.notes || null},
          updated_at = NOW()
        WHERE id = ${validated.id};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "UPDATE_CLIENT_PROJECT",
        target_table: "client_projects",
        target_id: validated.id,
        after_json: validated
      });

      return NextResponse.json({ ok: true, message: `Project '${validated.name}' updated.` });
    } else {
      // Create new project
      const res = await sql`
        INSERT INTO client_projects (
          name, client_name, initiative_code, repo_url, domain_url,
          milestone_status, contract_value_usd, delivery_date, notes
        ) VALUES (
          ${validated.name}, ${validated.clientName}, ${validated.initiativeCode || null},
          ${validated.repoUrl || null}, ${validated.domainUrl || null},
          ${validated.milestoneStatus}, ${validated.contractValueUsd},
          ${validated.deliveryDate ? new Date(validated.deliveryDate) : null},
          ${validated.notes || null}
        )
        RETURNING id;
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "CREATE_CLIENT_PROJECT",
        target_table: "client_projects",
        target_id: res[0].id,
        after_json: validated
      });

      return NextResponse.json({ ok: true, message: `Project '${validated.name}' registered.` });
    }
  } catch (err: any) {
    console.error("[Clients POST error]:", err);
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
      return NextResponse.json({ ok: false, error: "Project ID required." }, { status: 400 });
    }

    const sql = getDb();
    await sql`DELETE FROM client_projects WHERE id = ${id};`;

    await logAdminAction({
      actor_id: actorId,
      action: "DELETE_CLIENT_PROJECT",
      target_table: "client_projects",
      target_id: id
    });

    return NextResponse.json({ ok: true, message: "Client project deleted." });
  } catch (err: any) {
    console.error("[Clients DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
