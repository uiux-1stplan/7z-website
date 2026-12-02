"use client";

import React, { useEffect, useState } from "react";
import {
  Inbox,
  Download,
  Trash2,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  FileText,
  Clock,
  Users
} from "lucide-react";

interface Lead {
  id: number;
  reference: string;
  full_name: string;
  email: string;
  whatsapp?: string;
  asset_id: string;
  asset_title: string;
  status: string;
  created_at: string;
}

interface Waitlist {
  id: number;
  reference: string;
  product_id: string;
  product_title: string;
  full_name: string;
  email: string;
  whatsapp?: string;
  discipline?: string;
  status: string;
  created_at: string;
}

export default function LeadsPage() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [waitlist, setWaitlist] = useState<Waitlist[]>([]);
  const [uniqueEmailsCount, setUniqueEmailsCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"all" | "leads" | "waitlist">("all");
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/leads");
      const data = await res.json();
      if (data.ok) {
        setLeads(data.leads || []);
        setWaitlist(data.waitlist || []);
        setUniqueEmailsCount(data.uniqueEmailsCount || 0);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load captured leads." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const handleDelete = async (id: number, type: "lead" | "waitlist") => {
    const key = `${type}:${id}`;
    if (pendingDelete !== key) {
      setPendingDelete(key);
      return;
    }
    setPendingDelete(null);

    try {
      const res = await fetch(`/api/admin-v2/leads?id=${id}&type=${type}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchLeads();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Leads, Waitlist &amp; Lead Magnets
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Free Resource Vault downloads (5000 Prompts &amp; Handbook), product waitlist &amp; deduplicated audience.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <a href={`/api/admin-v2/leads?export=csv&type=${activeTab}`} className="btn btn-secondary btn-sm" download>
            <Download size={14} />
            <span>Export CSV</span>
          </a>
          <button onClick={fetchLeads} className="btn btn-secondary btn-sm" disabled={loading}>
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

      {/* Metrics Banner */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-title">Deduplicated Prospects</div>
          <div className="kpi-value">{uniqueEmailsCount}</div>
          <div className="kpi-sub">Unique verified email addresses</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Free Vault Downloads</div>
          <div className="kpi-value">{leads.length}</div>
          <div className="kpi-sub">5000 Prompts &amp; Video Handbook</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Product Waitlist Entries</div>
          <div className="kpi-value">{waitlist.length}</div>
          <div className="kpi-sub">AI Camera &amp; Autonomous Agents</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        <button
          onClick={() => setActiveTab("all")}
          className={`btn btn-sm ${activeTab === "all" ? "btn-primary" : "btn-secondary"}`}
        >
          All Captures ({leads.length + waitlist.length})
        </button>
        <button
          onClick={() => setActiveTab("leads")}
          className={`btn btn-sm ${activeTab === "leads" ? "btn-primary" : "btn-secondary"}`}
        >
          Free Resource Vault ({leads.length})
        </button>
        <button
          onClick={() => setActiveTab("waitlist")}
          className={`btn btn-sm ${activeTab === "waitlist" ? "btn-primary" : "btn-secondary"}`}
        >
          Product Waitlist ({waitlist.length})
        </button>
      </div>

      {/* Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Contact Name</th>
                <th>Email Address</th>
                <th>WhatsApp</th>
                <th>Resource / Product</th>
                <th>Captured Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {(activeTab === "all" || activeTab === "leads") &&
                leads.map((l) => (
                  <tr key={`lead-${l.id}`}>
                    <td>
                      <span className="badge badge-info">
                        <FileText size={11} />
                        Lead Magnet
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{l.full_name || "Free Resource Prospect"}</td>
                    <td style={{ color: "var(--tech-cyan)", fontWeight: 500 }}>{l.email}</td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>{l.whatsapp || "—"}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "13px" }}>{l.asset_title || "Prompt Vault"}</div>
                      <div style={{ fontSize: "10.5px", color: "var(--admin-text-dim)" }}>ID: {l.asset_id}</div>
                    </td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                      {new Date(l.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(l.id, "lead")}
                        className="btn btn-danger btn-sm"
                        title={pendingDelete === `lead:${l.id}` ? "Click again to confirm delete" : "Delete with deleted_registrations backup"}
                      >
                        <Trash2 size={13} />
                        {pendingDelete === `lead:${l.id}` && <span>Confirm?</span>}
                      </button>
                      {pendingDelete === `lead:${l.id}` && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                          className="btn btn-secondary btn-sm"
                        >
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}

              {(activeTab === "all" || activeTab === "waitlist") &&
                waitlist.map((w) => (
                  <tr key={`waitlist-${w.id}`}>
                    <td>
                      <span className="badge badge-tech-blue">
                        <Clock size={11} />
                        Waitlist
                      </span>
                    </td>
                    <td style={{ fontWeight: 600 }}>{w.full_name || "Waitlist Prospect"}</td>
                    <td style={{ color: "var(--tech-cyan)", fontWeight: 500 }}>{w.email}</td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>{w.whatsapp || "—"}</td>
                    <td>
                      <div style={{ fontWeight: 600, fontSize: "13px" }}>{w.product_title}</div>
                      <div style={{ fontSize: "10.5px", color: "var(--admin-text-dim)" }}>Role: {w.discipline || "General"}</div>
                    </td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                      {new Date(w.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        onClick={() => handleDelete(w.id, "waitlist")}
                        className="btn btn-danger btn-sm"
                        title={pendingDelete === `waitlist:${w.id}` ? "Click again to confirm delete" : "Delete with deleted_registrations backup"}
                      >
                        <Trash2 size={13} />
                        {pendingDelete === `waitlist:${w.id}` && <span>Confirm?</span>}
                      </button>
                      {pendingDelete === `waitlist:${w.id}` && (
                        <button
                          type="button"
                          onClick={() => setPendingDelete(null)}
                          className="btn btn-secondary btn-sm"
                        >
                          <span>Cancel</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
