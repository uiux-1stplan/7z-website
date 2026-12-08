"use client";

import React, { useEffect, useState } from "react";
import { upload } from "@vercel/blob/client";
import {
  Briefcase,
  Plus,
  Edit2,
  Trash2,
  ExternalLink,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FolderGit2,
  Calendar,
  Layers,
  Key,
  Lock,
  Unlock,
  ShieldAlert,
  FileUp,
  FileCheck,
  FileText,
  UserCheck,
  Users,
  Download,
  Eye,
  LogOut
} from "lucide-react";

interface PortalClient {
  client_key: string;
  display_name: string;
  company?: string;
  auth_type: "native" | "legacy_scope";
  legacy_scope?: string;
  username: string;
  status: "active" | "disabled";
  created_at: string;
  updated_at: string;
}

interface PortalFile {
  id: string;
  blob_pathname: string;
  original_name: string;
  content_type: string;
  size_bytes: string | number;
  description?: string;
  is_active: boolean;
  created_at: string;
}

interface FilePermission {
  client_key: string;
  file_id: string;
  can_view: boolean;
  can_download: boolean;
  allow_preview: boolean;
  allow_download: boolean;
  created_at: string;
}

interface ActiveSessionInfo {
  client_key: string;
  active_sessions_count: number;
  last_seen_at: string;
  expires_at: string;
}

interface ClientProject {
  id: string;
  name: string;
  client_name: string;
  initiative_code: string;
  repo_url?: string;
  domain_url?: string;
  milestone_status: "PLANNING" | "IN_PROGRESS" | "ACTIVE" | "FINAL_REVIEW" | "DELIVERED";
  contract_value_usd: number;
  delivery_date?: string;
  notes?: string;
}

async function readApiResponse<T = any>(res: Response): Promise<T> {
  const text = await res.text();
  let data: T;
  try {
    data = (text ? JSON.parse(text) : {}) as T;
  } catch {
    const isHtml = /^\s*(<!doctype html|<html)/i.test(text);
    throw new Error(isHtml || !text ? `Server returned a non-JSON response (${res.status}).` : text.slice(0, 240));
  }
  if (!res.ok) {
    throw new Error((data as any)?.error || (data as any)?.message || `Request failed (${res.status}).`);
  }
  return data;
}

export default function ClientsPage() {
  const [activeTab, setActiveTab] = useState<"accounts" | "vault" | "initiatives">("accounts");
  const [clients, setClients] = useState<PortalClient[]>([]);
  const [files, setFiles] = useState<PortalFile[]>([]);
  const [permissions, setPermissions] = useState<FilePermission[]>([]);
  const [sessions, setSessions] = useState<ActiveSessionInfo[]>([]);
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  // Modals State
  const [createClientOpen, setCreateClientOpen] = useState(false);
  const [newClient, setNewClient] = useState({ displayName: "", username: "", company: "", password: "" });

  const [editingClient, setEditingClient] = useState<PortalClient | null>(null);
  const [editClientForm, setEditClientForm] = useState({ displayName: "", company: "", password: "", status: "active" });

  const [permissionsModalClient, setPermissionsModalClient] = useState<PortalClient | null>(null);
  const [permissionPending, setPermissionPending] = useState<Map<string, "grant" | "revoke" | "preview" | "download">>(new Map());
  const [permissionFeedback, setPermissionFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [uploadForm, setUploadForm] = useState({ file: null as File | null, description: "", clientKey: "" });
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [editingProject, setEditingProject] = useState<Partial<ClientProject> | null>(null);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/clients");
      const data = await readApiResponse(res);
      if (data.ok) {
        setClients(data.clients || []);
        setFiles(data.files || []);
        setPermissions(data.permissions || []);
        setSessions(data.activeSessions || []);
        setProjects(data.projects || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load client data." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // Format bytes
  const formatSize = (bytes: string | number) => {
    const num = Number(bytes || 0);
    if (num < 1024) return `${num} B`;
    if (num < 1024 * 1024) return `${(num / 1024).toFixed(1)} KB`;
    return `${(num / (1024 * 1024)).toFixed(2)} MB`;
  };

  // --- CLIENT ACTIONS ---
  const handleCreateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create-client",
          data: {
            displayName: newClient.displayName,
            username: newClient.username,
            company: newClient.company,
            password: newClient.password,
            status: "active"
          }
        })
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setCreateClientOpen(false);
        setNewClient({ displayName: "", username: "", company: "", password: "" });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleUpdateClient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingClient) return;

    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-client",
          data: {
            clientKey: editingClient.client_key,
            displayName: editClientForm.displayName,
            company: editClientForm.company,
            password: editClientForm.password || undefined,
            status: editClientForm.status
          }
        })
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingClient(null);
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleToggleStatus = async (client: PortalClient) => {
    const nextStatus = client.status === "active" ? "disabled" : "active";
    const promptMsg = nextStatus === "disabled"
      ? `Revoke and disable portal access for '${client.display_name}'? Active sessions will be terminated immediately.`
      : `Re-activate portal access for '${client.display_name}'?`;
    if (!confirm(promptMsg)) return;

    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-client",
          data: {
            clientKey: client.client_key,
            status: nextStatus
          }
        })
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleRevokeSessions = async (clientKey: string, name: string) => {
    if (!confirm(`Force-logout and revoke all active sessions for '${name}'?`)) return;

    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "revoke-sessions",
          clientKey
        })
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDeleteClient = async (clientKey: string, name: string) => {
    if (!confirm(`Permanently delete client account '${name}'? All sessions and permissions will be removed.`)) return;

    try {
      const res = await fetch(`/api/admin-v2/clients?clientKey=${encodeURIComponent(clientKey)}`, {
        method: "DELETE"
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  // --- DELIVERABLE / FILE ACTIONS ---
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadForm((current) => ({ ...current, file }));
  };

  const handleUploadDeliverable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadForm.file) {
      setFeedback({ type: "error", msg: "Please select a file to upload." });
      return;
    }

    setUploading(true);
    setUploadProgress(0);
    try {
      const file = uploadForm.file;
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const blob = await upload(`portal/${Date.now()}-${safeName}`, file, {
        access: "private",
        handleUploadUrl: "/api/admin-v2/clients",
        clientPayload: JSON.stringify({
          originalName: file.name,
          title: uploadForm.description,
          clientKey: uploadForm.clientKey
        }),
        onUploadProgress: ({ percentage }) => setUploadProgress(Math.round(percentage))
      });
      const finalizeRes = await fetch("/api/admin-v2/clients", {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "finalize_upload",
          url: blob.url,
          pathname: blob.pathname,
          filename: file.name,
          size: file.size,
          contentType: file.type || "application/octet-stream",
          title: uploadForm.description,
          clientKey: uploadForm.clientKey || null
        })
      });
      const finalizeData = await readApiResponse<{ ok: boolean; error?: string }>(finalizeRes);
      if (!finalizeData.ok) {
        throw new Error(finalizeData.error || "The upload completed, but the deliverable could not be saved to the vault.");
      }
      setFeedback({ type: "success", msg: `File '${file.name}' uploaded to vault successfully.` });
      setUploadModalOpen(false);
      setUploadForm({ file: null, description: "", clientKey: "" });
      await fetchAllData();
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDeleteFile = async (fileId: string, name: string) => {
    if (!confirm(`Delete deliverable '${name}' from vault? Access will be removed for all clients.`)) return;

    try {
      const res = await fetch(`/api/admin-v2/clients?fileId=${encodeURIComponent(fileId)}`, {
        method: "DELETE"
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleTogglePermission = async (clientKey: string, fileId: string, currentGranted: boolean) => {
    const accessKey = `${clientKey}:${fileId}`;
    if (permissionPending.has(accessKey)) return;

    const previousPermissions = permissions;
    setPermissionPending((current) => new Map(current).set(accessKey, currentGranted ? "revoke" : "grant"));
    setPermissionFeedback(null);
    setPermissions((current) => {
      const withoutTarget = current.filter((permission) => !(permission.client_key === clientKey && permission.file_id === fileId));
      return currentGranted
        ? withoutTarget
        : [...withoutTarget, { client_key: clientKey, file_id: fileId, can_view: true, can_download: false, allow_preview: true, allow_download: false, created_at: new Date().toISOString() }];
    });

    try {
      if (currentGranted) {
        const res = await fetch("/api/admin-v2/clients", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "revoke-file",
            data: { clientKey, fileId }
          })
        });
        const data = await readApiResponse<{ ok: boolean; message?: string; error?: string }>(res);
        if (!data.ok) throw new Error(data.error || "Could not revoke file access.");
        setPermissionFeedback({ type: "success", msg: data.message || "File access revoked." });
      } else {
        const res = await fetch("/api/admin-v2/clients", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "grant-file",
            data: { clientKey, fileId, allowPreview: true, allowDownload: false }
          })
        });
        const data = await readApiResponse<{ ok: boolean; message?: string; error?: string }>(res);
        if (!data.ok) throw new Error(data.error || "Could not grant file access.");
        setPermissionFeedback({ type: "success", msg: data.message || "File access granted." });
      }
      await fetchAllData();
    } catch (err: any) {
      setPermissions(previousPermissions);
      const message = err instanceof Error ? err.message : "Could not update file access.";
      setPermissionFeedback({ type: "error", msg: message });
      setFeedback({ type: "error", msg: message });
    } finally {
      setPermissionPending((current) => {
        const next = new Map(current);
        next.delete(accessKey);
        return next;
      });
    }
  };

  const handleSetFilePermission = async (clientKey: string, fileId: string, permission: "preview" | "download", value: boolean) => {
    const accessKey = `${clientKey}:${fileId}`;
    if (permissionPending.has(accessKey)) return;
    const previousPermissions = permissions;
    const target = permissions.find((item) => item.client_key === clientKey && item.file_id === fileId);
    if (!target) return;
    const allowPreview = permission === "preview" ? value : target.allow_preview;
    const allowDownload = permission === "download" ? value : target.allow_download;
    setPermissionPending((current) => new Map(current).set(accessKey, permission));
    setPermissionFeedback(null);
    setPermissions((current) => current.map((item) => item.client_key === clientKey && item.file_id === fileId
      ? { ...item, allow_preview: allowPreview, allow_download: allowDownload, can_view: allowPreview, can_download: allowDownload }
      : item));
    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST", credentials: "include", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "grant-file", data: { clientKey, fileId, allowPreview, allowDownload } })
      });
      const data = await readApiResponse<{ ok: boolean; message?: string; error?: string }>(res);
      if (!data.ok) throw new Error(data.error || `Could not update ${permission} permission.`);
      setPermissionFeedback({ type: "success", msg: data.message || `${permission === "preview" ? "Preview" : "Download"} permission updated.` });
      await fetchAllData();
    } catch (err: any) {
      setPermissions(previousPermissions);
      const message = err instanceof Error ? err.message : "Could not update file permission.";
      setPermissionFeedback({ type: "error", msg: message });
      setFeedback({ type: "error", msg: message });
    } finally {
      setPermissionPending((current) => { const next = new Map(current); next.delete(accessKey); return next; });
    }
  };

  // --- INITIATIVE ACTIONS ---
  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "project", data: editingProject })
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingProject(null);
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDeleteProject = async (id: string, name: string) => {
    if (!confirm(`Delete client engagement '${name}'?`)) return;

    try {
      const res = await fetch(`/api/admin-v2/clients?projectId=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await readApiResponse(res);
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchAllData();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const getMilestoneBadge = (status: string) => {
    switch (status) {
      case "DELIVERED":
        return <span className="badge badge-success">Delivered</span>;
      case "FINAL_REVIEW":
        return <span className="badge badge-info">Final Review</span>;
      case "ACTIVE":
      case "IN_PROGRESS":
        return <span className="badge badge-tech-blue">In Progress</span>;
      case "PLANNING":
      default:
        return <span className="badge" style={{ backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", color: "var(--admin-text-muted)" }}>Planning</span>;
    }
  };

  // Stats
  const activeClientsCount = clients.filter((c) => c.status === "active").length;
  const totalActiveSessions = sessions.reduce((sum, s) => sum + (s.active_sessions_count || 0), 0);

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Client Vault &amp; Private Access Manager
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Real /private-access/ accounts, access codes, immediate session revocation &amp; @vercel/blob deliverables.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
          {activeTab === "accounts" && (
            <button onClick={() => setCreateClientOpen(true)} className="btn btn-primary btn-sm">
              <Plus size={14} />
              <span>Create Client Account</span>
            </button>
          )}
          {activeTab === "vault" && (
            <button onClick={() => setUploadModalOpen(true)} className="btn btn-primary btn-sm">
              <FileUp size={14} />
              <span>Upload Deliverable</span>
            </button>
          )}
          {activeTab === "initiatives" && (
            <button
              onClick={() =>
                setEditingProject({
                  name: "",
                  client_name: "",
                  initiative_code: "",
                  repo_url: "",
                  domain_url: "",
                  milestone_status: "IN_PROGRESS",
                  contract_value_usd: 0,
                  notes: ""
                })
              }
              className="btn btn-primary btn-sm"
            >
              <Plus size={14} />
              <span>New Initiative</span>
            </button>
          )}
          <button onClick={fetchAllData} className="btn btn-secondary btn-sm" disabled={loading}>
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          </button>
        </div>
      </div>

      {feedback && (
        <div
          style={{
            padding: "14px 18px",
            borderRadius: "8px",
            marginBottom: "20px",
            backgroundColor: feedback.type === "success" ? "var(--status-success-bg)" : "var(--status-danger-bg)",
            border: `1px solid ${feedback.type === "success" ? "var(--status-success)" : "var(--status-danger)"}`,
            color: feedback.type === "success" ? "var(--status-success)" : "var(--status-danger)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontSize: "13.5px"
          }}
        >
          {feedback.type === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
          <span>{feedback.msg}</span>
        </div>
      )}

      {/* KPI Cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px", marginBottom: "24px" }}>
        <div className="data-card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: "12px", color: "var(--admin-text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>
            Client Accounts
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--admin-text-main)", marginTop: "6px" }}>
            {activeClientsCount} <span style={{ fontSize: "13px", color: "var(--admin-text-dim)", fontWeight: 500 }}>/ {clients.length} Total</span>
          </div>
        </div>

        <div className="data-card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: "12px", color: "var(--admin-text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>
            Active /private-access/ Sessions
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--tech-cyan)", marginTop: "6px" }}>
            {totalActiveSessions}
          </div>
        </div>

        <div className="data-card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: "12px", color: "var(--admin-text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>
            Vault Deliverables (@vercel/blob)
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--admin-text-main)", marginTop: "6px" }}>
            {files.length} Files
          </div>
        </div>

        <div className="data-card" style={{ padding: "18px 20px" }}>
          <div style={{ fontSize: "12px", color: "var(--admin-text-dim)", textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>
            Corporate Initiatives
          </div>
          <div style={{ fontSize: "24px", fontWeight: 800, color: "var(--admin-text-main)", marginTop: "6px" }}>
            {projects.length}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button
          onClick={() => setActiveTab("accounts")}
          className={`btn btn-sm ${activeTab === "accounts" ? "btn-primary" : "btn-secondary"}`}
        >
          <Users size={14} />
          <span>Client Vault Accounts ({clients.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("vault")}
          className={`btn btn-sm ${activeTab === "vault" ? "btn-primary" : "btn-secondary"}`}
        >
          <FolderGit2 size={14} />
          <span>Private Deliverables ({files.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("initiatives")}
          className={`btn btn-sm ${activeTab === "initiatives" ? "btn-primary" : "btn-secondary"}`}
        >
          <Briefcase size={14} />
          <span>Initiatives &amp; Contracts ({projects.length})</span>
        </button>
      </div>

      {/* TAB 1: CLIENT VAULT ACCOUNTS */}
      {activeTab === "accounts" && (
        <div className="data-card">
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Client Name / Company</th>
                  <th>Client ID (Username)</th>
                  <th>Auth Type</th>
                  <th>Access Status</th>
                  <th>Active Sessions</th>
                  <th>Granted Files</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {clients.map((c) => {
                  const clientSessions = sessions.find((s) => s.client_key === c.client_key);
                  const clientPerms = permissions.filter((p) => p.client_key === c.client_key && (p.allow_preview || p.allow_download));
                  return (
                    <tr key={c.client_key}>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--admin-text-main)" }}>{c.display_name}</div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{c.company || "Independent Client"}</div>
                      </td>
                      <td>
                        <span style={{ fontFamily: "monospace", color: "var(--tech-cyan)", fontWeight: 700 }}>
                          {c.username || c.legacy_scope || "—"}
                        </span>
                      </td>
                      <td>
                        <span className="badge badge-tech-blue">
                          {c.auth_type === "native" ? "Native Account" : "Legacy Scope"}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${c.status === "active" ? "badge-success" : "badge-danger"}`}>
                          {c.status === "active" ? "Active" : "Disabled / Revoked"}
                        </span>
                      </td>
                      <td>
                        {clientSessions && clientSessions.active_sessions_count > 0 ? (
                          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                            <span className="badge badge-success">
                              {clientSessions.active_sessions_count} Live
                            </span>
                            <button
                              onClick={() => handleRevokeSessions(c.client_key, c.display_name)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: "2px 6px", fontSize: "10px" }}
                              title="Immediate Force-Logout"
                            >
                              <LogOut size={11} />
                              <span>Revoke</span>
                            </button>
                          </div>
                        ) : (
                          <span style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>None</span>
                        )}
                      </td>
                      <td>
                        <button
                          onClick={() => setPermissionsModalClient(c)}
                          className="btn btn-secondary btn-sm"
                          style={{ padding: "4px 8px", fontSize: "11px" }}
                        >
                          <FileCheck size={12} />
                          <span>{clientPerms.length} File(s)</span>
                        </button>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                          <button
                            onClick={() => {
                              setEditingClient(c);
                              setEditClientForm({
                                displayName: c.display_name,
                                company: c.company || "",
                                password: "",
                                status: c.status
                              });
                            }}
                            className="btn btn-secondary btn-sm"
                            title="Edit Credentials & Status"
                          >
                            <Edit2 size={13} />
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleToggleStatus(c)}
                            className={`btn btn-sm ${c.status === "active" ? "btn-danger" : "btn-secondary"}`}
                            title={c.status === "active" ? "Disable & Revoke Access" : "Activate Access"}
                          >
                            {c.status === "active" ? <Lock size={13} /> : <Unlock size={13} />}
                          </button>
                          {c.auth_type === "native" && (
                            <button
                              onClick={() => handleDeleteClient(c.client_key, c.display_name)}
                              className="btn btn-danger btn-sm"
                              title="Delete Client Account"
                            >
                              <Trash2 size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: VAULT DELIVERABLES */}
      {activeTab === "vault" && (
        <div className="data-card">
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Deliverable Name</th>
                  <th>Content Type</th>
                  <th>File Size</th>
                  <th>Upload Date</th>
                  <th>Assigned Clients</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {files.map((f) => {
                  const assignedPerms = permissions.filter((p) => p.file_id === f.id);
                  return (
                    <tr key={f.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--admin-text-main)", display: "flex", alignItems: "center", gap: "8px" }}>
                          <FileText size={16} className="text-azure" />
                          <span>{f.original_name}</span>
                        </div>
                        {f.description && (
                          <div style={{ fontSize: "11px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
                            {f.description}
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{ fontSize: "11px", fontFamily: "monospace", color: "var(--admin-text-dim)" }}>
                          {f.content_type}
                        </span>
                      </td>
                      <td style={{ fontSize: "12px", fontFamily: "monospace" }}>{formatSize(f.size_bytes)}</td>
                      <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                        {new Date(f.created_at).toLocaleDateString()}
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                          {assignedPerms.length > 0 ? (
                            assignedPerms.map((p) => {
                              const matchClient = clients.find((c) => c.client_key === p.client_key);
                              return (
                                <span key={p.client_key} className="badge badge-tech-blue" style={{ fontSize: "10px" }}>
                                  {matchClient?.display_name || p.client_key.slice(0, 10)}
                                </span>
                              );
                            })
                          ) : (
                            <span style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>Unassigned</span>
                          )}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          <button
                            onClick={() => handleDeleteFile(f.id, f.original_name)}
                            className="btn btn-danger btn-sm"
                            title="Delete File from Vault"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: INITIATIVES & MILESTONES */}
      {activeTab === "initiatives" && (
        <div className="data-card">
          <div className="table-responsive">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Initiative / Engagement</th>
                  <th>Client</th>
                  <th>Code</th>
                  <th>Milestone Status</th>
                  <th>Contract Value</th>
                  <th>Delivery Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: "var(--admin-text-main)" }}>{p.name}</div>
                      {p.notes && <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{p.notes}</div>}
                    </td>
                    <td>{p.client_name}</td>
                    <td>
                      <span className="badge badge-tech-blue">{p.initiative_code || "—"}</span>
                    </td>
                    <td>{getMilestoneBadge(p.milestone_status)}</td>
                    <td style={{ fontWeight: 700 }}>${p.contract_value_usd || 0}</td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                      {p.delivery_date ? new Date(p.delivery_date).toLocaleDateString() : "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button onClick={() => setEditingProject(p)} className="btn btn-secondary btn-sm">
                          <Edit2 size={13} />
                          <span>Edit</span>
                        </button>
                        <button onClick={() => handleDeleteProject(p.id, p.name)} className="btn btn-danger btn-sm">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CREATE CLIENT ACCOUNT */}
      {createClientOpen && (
        <div className="modal-overlay" onClick={() => setCreateClientOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Create New Client Vault Account</div>
              <button onClick={() => setCreateClientOpen(false)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleCreateClient}>
              <div className="form-group">
                <label className="form-label">Client Name (Display Name)</label>
                <input
                  type="text"
                  className="form-input"
                  value={newClient.displayName}
                  onChange={(e) => setNewClient({ ...newClient, displayName: e.target.value })}
                  placeholder="e.g. Yehia Al-Zoubi or SCMC Executive"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company / Organization</label>
                <input
                  type="text"
                  className="form-input"
                  value={newClient.company}
                  onChange={(e) => setNewClient({ ...newClient, company: e.target.value })}
                  placeholder="e.g. SCMC or Luna World Productions"
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Client ID / Username (Login)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newClient.username}
                    onChange={(e) => setNewClient({ ...newClient, username: e.target.value })}
                    placeholder="e.g. yehia.7z or scmc.corp"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Vault Access Password (Min 12 chars)</label>
                  <input
                    type="password"
                    className="form-input"
                    value={newClient.password}
                    onChange={(e) => setNewClient({ ...newClient, password: e.target.value })}
                    placeholder="••••••••••••"
                    minLength={12}
                    required
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setCreateClientOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Create Account
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT CLIENT ACCOUNT & CREDENTIALS */}
      {editingClient && (
        <div className="modal-overlay" onClick={() => setEditingClient(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Client: {editingClient.display_name}</div>
              <button onClick={() => setEditingClient(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleUpdateClient}>
              <div className="form-group">
                <label className="form-label">Display Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editClientForm.displayName}
                  onChange={(e) => setEditClientForm({ ...editClientForm, displayName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Company</label>
                <input
                  type="text"
                  className="form-input"
                  value={editClientForm.company}
                  onChange={(e) => setEditClientForm({ ...editClientForm, company: e.target.value })}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Access Status</label>
                  <select
                    className="form-select"
                    value={editClientForm.status}
                    onChange={(e) => setEditClientForm({ ...editClientForm, status: e.target.value })}
                  >
                    <option value="active">Active (Access Granted)</option>
                    <option value="disabled">Disabled (Immediate Revocation)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">New Password (Leave blank to keep current)</label>
                  <input
                    type="password"
                    className="form-input"
                    value={editClientForm.password}
                    onChange={(e) => setEditClientForm({ ...editClientForm, password: e.target.value })}
                    placeholder="Min 12 chars..."
                    minLength={12}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingClient(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: UPLOAD DELIVERABLE TO @VERCEL/BLOB */}
      {uploadModalOpen && (
        <div className="modal-overlay" onClick={() => setUploadModalOpen(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Upload Private Deliverable to Vault</div>
              <button onClick={() => setUploadModalOpen(false)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleUploadDeliverable}>
              <div className="form-group">
                <label className="form-label">Select File (.html, .pdf, .zip, .pptx, etc.)</label>
                <input
                  type="file"
                  className="form-input"
                  onChange={handleFileSelect}
                  required
                />
                {uploadForm.file && <small>{uploadForm.file.name} · {formatSize(uploadForm.file.size)}</small>}
                {uploading && <progress className="upload-progress" max={100} value={uploadProgress}>{uploadProgress}%</progress>}
                {uploading && <small>{uploadProgress}% uploaded</small>}
              </div>

              <div className="form-group">
                <label className="form-label">Description / Deliverable Note</label>
                <input
                  type="text"
                  className="form-input"
                  value={uploadForm.description}
                  onChange={(e) => setUploadForm({ ...uploadForm, description: e.target.value })}
                  placeholder="e.g. Master Proposal V3 Presentation"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Assign to Client (Optional)</label>
                <select
                  className="form-select"
                  value={uploadForm.clientKey}
                  onChange={(e) => setUploadForm({ ...uploadForm, clientKey: e.target.value })}
                >
                  <option value="">Do not assign yet (Upload to Vault only)</option>
                  {clients.map((c) => (
                    <option key={c.client_key} value={c.client_key}>
                      {c.display_name} ({c.username || c.legacy_scope})
                    </option>
                  ))}
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setUploadModalOpen(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm" disabled={uploading}>
                  {uploading ? "Uploading to Blob..." : "Upload to Vault"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: MANAGE FILE PERMISSIONS PER CLIENT */}
      {permissionsModalClient && (
        <div className="modal-overlay" onClick={() => setPermissionsModalClient(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: "600px" }}>
            <div className="modal-header">
              <div className="modal-title">
                Vault Access: {permissionsModalClient.display_name}
              </div>
              <button onClick={() => setPermissionsModalClient(null)} className="modal-close-btn">✕</button>
            </div>

            <div style={{ marginBottom: "16px" }}>
              <p style={{ fontSize: "13px", color: "var(--admin-text-dim)" }}>
                Toggle files visible to this client inside their private portal at <code>/private-access/</code>.
              </p>
            </div>

            <div style={{ maxHeight: "350px", overflowY: "auto", border: "1px solid var(--admin-border)", borderRadius: "8px", padding: "10px" }}>
              {files.length === 0 ? (
                <div style={{ textAlign: "center", padding: "20px", color: "var(--admin-text-dim)", fontSize: "13px" }}>
                  No files uploaded to vault yet.
                </div>
              ) : (
                files.map((f) => {
                  const permission = permissions.find(
                    (p) => p.client_key === permissionsModalClient.client_key && p.file_id === f.id
                  );
                  const hasAccess = Boolean(permission);
                  const accessKey = `${permissionsModalClient.client_key}:${f.id}`;
                  const permissionAction = permissionPending.get(accessKey);
                  return (
                    <div
                      key={f.id}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "8px 12px",
                        borderBottom: "1px solid var(--admin-border)"
                      }}
                    >
                      <div>
                        <div style={{ fontSize: "13px", fontWeight: 600, color: "var(--admin-text-main)" }}>
                          {f.original_name}
                        </div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                          {formatSize(f.size_bytes)} · {new Date(f.created_at).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="vault-file-permission-controls">
                        {hasAccess && <>
                          <button type="button" className={`vault-permission-toggle ${permission?.allow_preview ? "is-enabled" : ""}`} disabled={Boolean(permissionAction)} aria-pressed={Boolean(permission?.allow_preview)} onClick={() => handleSetFilePermission(permissionsModalClient.client_key, f.id, "preview", !permission?.allow_preview)}>
                            {permissionAction === "preview" ? "Preview…" : `Preview ${permission?.allow_preview ? "ON" : "OFF"}`}
                          </button>
                          <button type="button" className={`vault-permission-toggle ${permission?.allow_download ? "is-enabled" : ""}`} disabled={Boolean(permissionAction)} aria-pressed={Boolean(permission?.allow_download)} onClick={() => handleSetFilePermission(permissionsModalClient.client_key, f.id, "download", !permission?.allow_download)}>
                            {permissionAction === "download" ? "Download…" : `Download ${permission?.allow_download ? "ON" : "OFF"}`}
                          </button>
                        </>}
                        <button
                          type="button"
                          onClick={() => handleTogglePermission(permissionsModalClient.client_key, f.id, hasAccess)}
                          className={`btn btn-sm ${hasAccess ? "btn-primary" : "btn-secondary"}`}
                          disabled={Boolean(permissionAction)}
                          aria-pressed={hasAccess}
                          aria-label={permissionAction ? (permissionAction === "revoke" ? "Revoking file access" : "Granting file access") : (hasAccess ? "Revoke Access — currently Granted" : "Grant Access")}
                          style={{ fontSize: "11px", padding: "4px 10px" }}
                        >
                          {permissionAction ? (permissionAction === "revoke" ? "Revoking…" : "Granting…") : (hasAccess ? "Revoke Access" : "Grant Access")}
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {permissionFeedback && (
              <div
                role={permissionFeedback.type === "error" ? "alert" : "status"}
                className={`vault-access-feedback vault-access-feedback-${permissionFeedback.type}`}
              >
                {permissionFeedback.type === "error" ? <AlertCircle size={15} /> : <CheckCircle size={15} />}
                <span>{permissionFeedback.msg}</span>
              </div>
            )}

            <div className="modal-footer" style={{ marginTop: "16px" }}>
              <button type="button" onClick={() => setPermissionsModalClient(null)} className="btn btn-primary btn-sm">
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 5: INITIATIVE PROJECT EDIT/CREATE */}
      {editingProject && (
        <div className="modal-overlay" onClick={() => setEditingProject(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">{editingProject.id ? "Edit Initiative" : "New Initiative"}</div>
              <button onClick={() => setEditingProject(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSaveProject}>
              <div className="form-group">
                <label className="form-label">Initiative Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingProject.name || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, name: e.target.value })}
                  placeholder="e.g. SCMC Corporate Identity & Portal"
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Client Name</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingProject.client_name || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, client_name: e.target.value })}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Initiative Code</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingProject.initiative_code || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, initiative_code: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Milestone Status</label>
                  <select
                    className="form-select"
                    value={editingProject.milestone_status || "IN_PROGRESS"}
                    onChange={(e) => setEditingProject({ ...editingProject, milestone_status: e.target.value as any })}
                  >
                    <option value="PLANNING">Planning</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="ACTIVE">Active</option>
                    <option value="FINAL_REVIEW">Final Review</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Contract Value (USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingProject.contract_value_usd || 0}
                    onChange={(e) => setEditingProject({ ...editingProject, contract_value_usd: Number(e.target.value) })}
                    min="0"
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingProject(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Initiative
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
