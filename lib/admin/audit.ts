import { getDb } from "./db";

export interface AuditLogEntry {
  actor_id: string;
  action: string;
  target_table: string;
  target_id?: string | null;
  before_json?: any;
  after_json?: any;
  ip_address?: string | null;
}

export async function logAdminAction(entry: AuditLogEntry): Promise<void> {
  try {
    const sql = getDb();
    await sql`
      INSERT INTO admin_audit_logs (
        actor_id,
        action,
        target_table,
        target_id,
        before_json,
        after_json,
        ip_address
      ) VALUES (
        ${entry.actor_id},
        ${entry.action},
        ${entry.target_table},
        ${entry.target_id || null},
        ${entry.before_json ? JSON.stringify(entry.before_json) : null}::jsonb,
        ${entry.after_json ? JSON.stringify(entry.after_json) : null}::jsonb,
        ${entry.ip_address || null}
      );
    `;
  } catch (err: any) {
    console.error("[logAdminAction failed]:", err.message);
  }
}
