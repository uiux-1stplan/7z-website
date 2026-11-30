"use client";

import React, { useEffect, useState } from "react";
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
  Layers
} from "lucide-react";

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

export default function ClientsPage() {
  const [projects, setProjects] = useState<ClientProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProject, setEditingProject] = useState<Partial<ClientProject> | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/clients");
      const data = await res.json();
      if (data.ok) {
        setProjects(data.projects || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load client projects." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;

    try {
      const res = await fetch("/api/admin-v2/clients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingProject)
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingProject(null);
        await fetchProjects();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`Delete client engagement '${name}'?`)) return;

    try {
      const res = await fetch(`/api/admin-v2/clients?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchProjects();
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

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Client Projects &amp; Delivery Vault
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Central registry for enterprise client initiatives (SCMC, Luna World, Kids AI, 9:16 Reels, Corporate Profile).
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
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
            <span>New Engagement</span>
          </button>
          <button onClick={fetchProjects} className="btn btn-secondary btn-sm" disabled={loading}>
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

      {/* Projects Grid */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "20px", marginBottom: "32px" }}>
        {projects.map((p) => (
          <div key={p.id} className="data-card" style={{ padding: "24px", marginBottom: 0 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "16px" }}>
              <div>
                <span className="badge badge-tech-blue" style={{ marginBottom: "8px" }}>
                  {p.initiative_code || "ENGAGEMENT"}
                </span>
                <h3 style={{ fontSize: "17px", fontWeight: 700, color: "var(--admin-text-main)" }}>
                  {p.name}
                </h3>
                <div style={{ fontSize: "12px", color: "var(--tech-cyan)", fontWeight: 600 }}>
                  Client: {p.client_name}
                </div>
              </div>
              <div>{getMilestoneBadge(p.milestone_status)}</div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "8px", fontSize: "12.5px", color: "var(--admin-text-muted)", marginBottom: "20px" }}>
              {p.domain_url && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <ExternalLink size={13} color="var(--tech-cyan)" />
                  <a href={p.domain_url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--tech-cyan)", textDecoration: "none" }}>
                    {p.domain_url}
                  </a>
                </div>
              )}
              {p.repo_url && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <FolderGit2 size={13} color="var(--tech-blue)" />
                  <a href={p.repo_url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--admin-text-main)", textDecoration: "none" }}>
                    Repository
                  </a>
                </div>
              )}
              {p.delivery_date && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <Calendar size={13} color="var(--admin-text-dim)" />
                  <span>Target Delivery: {new Date(p.delivery_date).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid var(--admin-border)", paddingTop: "14px" }}>
              <div style={{ fontSize: "14px", fontWeight: 800, color: "var(--admin-text-main)" }}>
                {p.contract_value_usd ? `$${Number(p.contract_value_usd).toLocaleString()}` : "Proprietary"}
              </div>
              <div style={{ display: "flex", gap: "6px" }}>
                <button
                  onClick={() => setEditingProject(p)}
                  className="btn btn-secondary btn-sm"
                  title="Edit Milestone & Details"
                >
                  <Edit2 size={13} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(p.id, p.name)}
                  className="btn btn-danger btn-sm"
                  title="Delete Engagement"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Edit Modal */}
      {editingProject && (
        <div className="modal-overlay" onClick={() => setEditingProject(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">
                {editingProject.id ? "Edit Client Initiative" : "New Enterprise Engagement"}
              </div>
              <button onClick={() => setEditingProject(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">Project Name</label>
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
                    placeholder="e.g. SCMC or Yahya Al-Zoubi"
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Initiative Code</label>
                  <input
                    type="text"
                    className="form-input"
                    value={editingProject.initiative_code || ""}
                    onChange={(e) => setEditingProject({ ...editingProject, initiative_code: e.target.value.toUpperCase() })}
                    placeholder="e.g. LUNA_WORLD, KIDS_AI"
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
                    <option value="ACTIVE">Active Deployment</option>
                    <option value="FINAL_REVIEW">Final Review</option>
                    <option value="DELIVERED">Delivered</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Contract Value ($ USD)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingProject.contract_value_usd || 0}
                    onChange={(e) => setEditingProject({ ...editingProject, contract_value_usd: Number(e.target.value) })}
                    min={0}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Domain / Live URL</label>
                <input
                  type="url"
                  className="form-input"
                  value={editingProject.domain_url || ""}
                  onChange={(e) => setEditingProject({ ...editingProject, domain_url: e.target.value })}
                  placeholder="https://..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Target Delivery Date</label>
                <input
                  type="date"
                  className="form-input"
                  value={editingProject.delivery_date ? String(editingProject.delivery_date).split("T")[0] : ""}
                  onChange={(e) => setEditingProject({ ...editingProject, delivery_date: e.target.value })}
                />
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingProject(null)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Engagement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
