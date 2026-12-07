import { NextResponse } from "next/server";
import { getDb } from "@/lib/admin/db";
import { verifyAdminSession } from "@/lib/admin/auth";
import { logAdminAction } from "@/lib/admin/audit";
import {
  ClientProjectSchema,
  ClientAccountSchema,
  ClientFilePermissionSchema
} from "@/lib/admin/schemas";
import { hashPortalPassword, normalizeClientId } from "@/lib/portal-client-auth.mjs";
import { del, head } from "@vercel/blob";
import { handleUpload } from "@vercel/blob/client";
import crypto from "node:crypto";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  try {
    await verifyAdminSession(req);
    const sql = getDb();

    // 1. Real Private Access client accounts
    const clients = await sql`
      SELECT 
        client_key, display_name, company, auth_type, legacy_scope, 
        username, status, created_at, updated_at
      FROM portal_clients
      ORDER BY 
        CASE WHEN auth_type = 'legacy_scope' THEN 0 ELSE 1 END,
        LOWER(display_name);
    `;

    // 2. Real Private Access vault deliverables in @vercel/blob
    const files = await sql`
      SELECT id, blob_pathname, blob_url, title, original_name, content_type, size_bytes, description, is_active, created_at
      FROM portal_files
      ORDER BY created_at DESC;
    `;

    // 3. File permissions per client
    const permissions = await sql`
      SELECT client_key, file_id, can_view, can_download, created_at
      FROM portal_client_file_permissions;
    `;

    // 4. Active client sessions (with expiration)
    const activeSessions = await sql`
      SELECT client_key, COUNT(*)::int as active_sessions_count, MAX(last_seen_at) as last_seen_at, MAX(expires_at) as expires_at
      FROM portal_client_sessions
      WHERE expires_at > NOW()
      GROUP BY client_key;
    `;

    // 5. Existing initiative project tracking
    const projects = await sql`
      SELECT * FROM client_projects ORDER BY created_at DESC;
    `;

    return NextResponse.json({
      ok: true,
      clients,
      files,
      permissions,
      activeSessions,
      projects
    });
  } catch (err: any) {
    console.error("[Clients GET error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const requestBody = await req.clone().json().catch(() => null);
    const isBlobCallback = requestBody?.type === "blob.upload-completed";
    const admin = isBlobCallback ? null : await verifyAdminSession(req);
    if (!isBlobCallback && !admin) {
      return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
    }
    const actorId = admin?.email || "";

    // Vercel Blob's browser upload handshake shares this existing route.
    if (requestBody?.type === "blob.generate-client-token") {
      const token = process.env.BLOB_READ_WRITE_TOKEN;
      if (!token) {
        return NextResponse.json({ ok: false, error: "BLOB_READ_WRITE_TOKEN not configured." }, { status: 500 });
      }

      const response = await handleUpload({
        body: requestBody,
        request: req,
        onBeforeGenerateToken: async (pathname, clientPayload) => {
          if (!pathname.startsWith("portal/") || pathname.includes("..") || pathname.includes("\\")) {
            throw new Error("Invalid private file pathname.");
          }
          const metadata = JSON.parse(clientPayload || "{}");
          if (typeof metadata.originalName !== "string" || !metadata.originalName.trim()) {
            throw new Error("A file name is required.");
          }
          return {
            addRandomSuffix: true,
            maximumSizeInBytes: 5 * 1024 * 1024 * 1024,
            callbackUrl: new URL(req.url).origin + "/api/admin-v2/clients",
            tokenPayload: JSON.stringify({
              originalName: metadata.originalName.slice(0, 500),
              title: typeof metadata.title === "string" ? metadata.title.slice(0, 1000) : "",
              clientKey: typeof metadata.clientKey === "string" ? metadata.clientKey : "",
              actorId
            })
          };
        },
        onUploadCompleted: async ({ blob, tokenPayload }) => {
          const metadata = JSON.parse(tokenPayload || "{}");
          const blobMetadata = await head(blob.pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
          const sql = getDb();
          const [newFile] = await sql`
            INSERT INTO portal_files (
              blob_pathname, blob_url, title, original_name, content_type, size_bytes, description, uploaded_by, is_active
            ) VALUES (
              ${blob.pathname}, ${blob.url}, ${metadata.title || metadata.originalName}, ${metadata.originalName},
              ${blob.contentType || "application/octet-stream"}, ${blobMetadata.size}, ${metadata.title || null}, ${metadata.actorId}, TRUE
            )
            RETURNING id, blob_pathname, original_name, content_type, size_bytes, description, is_active, created_at;
          `;

          if (metadata.clientKey) {
            await sql`
              INSERT INTO portal_client_file_permissions (
                client_key, file_id, can_view, can_download, granted_by, created_at, updated_at
              ) VALUES (
                ${metadata.clientKey}, ${newFile.id}, TRUE, TRUE, ${metadata.actorId}, NOW(), NOW()
              )
              ON CONFLICT (client_key, file_id) DO UPDATE
                SET can_view = TRUE, can_download = TRUE, updated_at = NOW();
            `;
          }

          await logAdminAction({
            actor_id: metadata.actorId,
            action: "UPLOAD_PORTAL_FILE",
            target_table: "portal_files",
            target_id: newFile.id,
            after_json: { originalName: metadata.originalName, title: metadata.title, clientKey: metadata.clientKey || null, url: blob.url, pathname: blob.pathname, size: blobMetadata.size, contentType: blob.contentType }
          });
        }
      });
      return NextResponse.json(response);
    }

    const body = requestBody;
    if (!body || typeof body !== "object") {
      return NextResponse.json({ ok: false, error: "Invalid JSON request." }, { status: 400 });
    }
    const action = body.action || "project";
    const sql = getDb();

    // --- ACTION 1: CREATE CLIENT ACCOUNT ---
    if (action === "create-client") {
      const validated = ClientAccountSchema.parse(body.data);
      const username = normalizeClientId(validated.username);

      if (!validated.password || validated.password.length < 12) {
        return NextResponse.json({
          ok: false,
          error: "Password must contain at least 12 characters for secure vault access."
        }, { status: 400 });
      }

      // Check duplicate
      const duplicate = await sql`
        SELECT client_key FROM portal_clients WHERE LOWER(username) = ${username} LIMIT 1;
      `;
      if (duplicate.length > 0) {
        return NextResponse.json({ ok: false, error: "This Client ID / username already exists." }, { status: 409 });
      }

      const clientKey = `native:${crypto.randomUUID()}`;
      const passwordHash = await hashPortalPassword(validated.password);

      const [newClient] = await sql`
        INSERT INTO portal_clients (
          client_key, display_name, company, auth_type, username, password_hash, status, created_at, updated_at
        ) VALUES (
          ${clientKey}, ${validated.displayName}, ${validated.company || null}, 'native',
          ${username}, ${passwordHash}, ${validated.status}, NOW(), NOW()
        )
        RETURNING client_key, display_name, company, auth_type, username, status, created_at;
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "CREATE_PORTAL_CLIENT",
        target_table: "portal_clients",
        target_id: clientKey,
        after_json: { username, displayName: validated.displayName, company: validated.company }
      });

      return NextResponse.json({
        ok: true,
        message: `Client account '${validated.displayName}' created successfully.`,
        client: newClient
      });
    }

    // --- ACTION 2: UPDATE CLIENT ACCOUNT & PASSWORD ---
    if (action === "update-client") {
      const { clientKey, displayName, company, status, password } = body.data || {};
      if (!clientKey) {
        return NextResponse.json({ ok: false, error: "Missing clientKey." }, { status: 400 });
      }

      const [existing] = await sql`SELECT * FROM portal_clients WHERE client_key = ${clientKey};`;
      if (!existing) {
        return NextResponse.json({ ok: false, error: "Client not found." }, { status: 404 });
      }

      let passwordHash = existing.password_hash;
      if (password && password.trim().length > 0) {
        if (password.trim().length < 12) {
          return NextResponse.json({ ok: false, error: "New password must be at least 12 characters." }, { status: 400 });
        }
        passwordHash = await hashPortalPassword(password.trim());
        // Invalidate old sessions on password change
        await sql`DELETE FROM portal_client_sessions WHERE client_key = ${clientKey};`;
      }

      const newStatus = status === "disabled" ? "disabled" : "active";
      if (newStatus === "disabled") {
        // Immediate session termination / revocation
        await sql`DELETE FROM portal_client_sessions WHERE client_key = ${clientKey};`;
      }

      await sql`
        UPDATE portal_clients
        SET 
          display_name = ${displayName || existing.display_name},
          company = ${company !== undefined ? company : existing.company},
          password_hash = ${passwordHash},
          status = ${newStatus},
          updated_at = NOW()
        WHERE client_key = ${clientKey};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "UPDATE_PORTAL_CLIENT",
        target_table: "portal_clients",
        target_id: clientKey,
        before_json: { status: existing.status, displayName: existing.display_name },
        after_json: { status: newStatus, displayName, passwordChanged: Boolean(password) }
      });

      return NextResponse.json({
        ok: true,
        message: `Client '${displayName || existing.display_name}' updated successfully.`
      });
    }

    // --- ACTION 3: IMMEDIATE SESSION REVOCATION ---
    if (action === "revoke-sessions") {
      const { clientKey } = body;
      if (!clientKey) {
        return NextResponse.json({ ok: false, error: "Missing clientKey." }, { status: 400 });
      }

      await sql`
        DELETE FROM portal_client_sessions WHERE client_key = ${clientKey};
      `;

      await logAdminAction({
        actor_id: actorId,
        action: "REVOKE_PORTAL_CLIENT_SESSIONS",
        target_table: "portal_client_sessions",
        target_id: clientKey
      });

      return NextResponse.json({
        ok: true,
        message: "All active sessions for this client have been revoked immediately."
      });
    }

    // --- ACTION 5: GRANT / UPDATE FILE PERMISSION ---
    if (action === "grant-file") {
      const validated = ClientFilePermissionSchema.parse(body.data);
      await sql`
        INSERT INTO portal_client_file_permissions (
          client_key, file_id, can_view, can_download, granted_by, created_at, updated_at
        ) VALUES (
          ${validated.clientKey}, ${validated.fileId}, ${validated.canView}, ${validated.canDownload}, ${actorId}, NOW(), NOW()
        )
        ON CONFLICT (client_key, file_id) DO UPDATE 
          SET can_view = EXCLUDED.can_view, can_download = EXCLUDED.can_download, updated_at = NOW();
      `;

      return NextResponse.json({ ok: true, message: "File permission updated." });
    }

    // --- ACTION 6: REVOKE FILE PERMISSION ---
    if (action === "revoke-file") {
      const { clientKey, fileId } = body.data || {};
      if (!clientKey || !fileId) {
        return NextResponse.json({ ok: false, error: "Missing clientKey or fileId." }, { status: 400 });
      }

      await sql`
        DELETE FROM portal_client_file_permissions
        WHERE client_key = ${clientKey} AND file_id = ${fileId};
      `;

      return NextResponse.json({ ok: true, message: "File access revoked from client." });
    }

    // --- ACTION 7: LEGACY INITIATIVE PROJECT CRUD (BACKWARD COMPATIBLE) ---
    const validated = ClientProjectSchema.parse(body.data || body);
    if (validated.id) {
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

      return NextResponse.json({ ok: true, message: `Initiative '${validated.name}' updated.` });
    } else {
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

      return NextResponse.json({ ok: true, message: `Initiative '${validated.name}' registered.` });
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
    const clientKey = searchParams.get("clientKey");
    const fileId = searchParams.get("fileId");
    const projectId = searchParams.get("projectId") || searchParams.get("id");

    const sql = getDb();

    // 1. Delete Client Account
    if (clientKey) {
      await sql`DELETE FROM portal_client_sessions WHERE client_key = ${clientKey};`;
      await sql`DELETE FROM portal_client_file_permissions WHERE client_key = ${clientKey};`;
      await sql`DELETE FROM portal_clients WHERE client_key = ${clientKey};`;

      await logAdminAction({
        actor_id: actorId,
        action: "DELETE_PORTAL_CLIENT",
        target_table: "portal_clients",
        target_id: clientKey
      });

      return NextResponse.json({ ok: true, message: "Client account and sessions removed." });
    }

    // 2. Delete Vault File
    if (fileId) {
      const [file] = await sql`SELECT blob_pathname FROM portal_files WHERE id = ${fileId};`;
      await sql`DELETE FROM portal_client_file_permissions WHERE file_id = ${fileId};`;
      await sql`DELETE FROM portal_files WHERE id = ${fileId};`;

      if (file?.blob_pathname && process.env.BLOB_READ_WRITE_TOKEN) {
        try {
          await del(file.blob_pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
        } catch (delErr) {
          console.warn("[Vercel Blob delete warning]:", delErr);
        }
      }

      await logAdminAction({
        actor_id: actorId,
        action: "DELETE_PORTAL_FILE",
        target_table: "portal_files",
        target_id: fileId
      });

      return NextResponse.json({ ok: true, message: "Vault deliverable removed." });
    }

    // 3. Delete Initiative Project
    if (projectId) {
      await sql`DELETE FROM client_projects WHERE id = ${projectId};`;

      await logAdminAction({
        actor_id: actorId,
        action: "DELETE_CLIENT_PROJECT",
        target_table: "client_projects",
        target_id: projectId
      });

      return NextResponse.json({ ok: true, message: "Client initiative deleted." });
    }

    return NextResponse.json({ ok: false, error: "Missing clientKey, fileId, or projectId." }, { status: 400 });
  } catch (err: any) {
    console.error("[Clients DELETE error]:", err);
    return NextResponse.json({ ok: false, error: err.message }, { status: 500 });
  }
}
