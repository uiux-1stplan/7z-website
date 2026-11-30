"use client";

import React, { useEffect, useState } from "react";
import {
  TicketPercent,
  Plus,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Trash2,
  ToggleLeft,
  ToggleRight
} from "lucide-react";

interface PromoCode {
  id: string;
  code: string;
  affiliate_name: string;
  discount_percent: number;
  discount_amount: number;
  discount_type: "percentage" | "fixed";
  commission_percent: number;
  status: "active" | "disabled";
  max_redemptions: number;
  redemption_count: number;
  expires_at: string | null;
  created_at: string;
}

export default function PromosPage() {
  const [promos, setPromos] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const [newCode, setNewCode] = useState({
    code: "",
    discountType: "percentage",
    discountPercent: 15,
    discountAmount: 0,
    commissionPercent: 20,
    affiliateName: "",
    maxRedemptions: 100,
    expiresAt: ""
  });

  const fetchPromos = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/promos");
      const data = await res.json();
      if (data.ok) {
        setPromos(data.codes || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load promo codes." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPromos();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin-v2/promos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newCode,
          code: newCode.code.trim().toUpperCase()
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setShowCreateModal(false);
        setNewCode({
          code: "",
          discountType: "percentage",
          discountPercent: 15,
          discountAmount: 0,
          commissionPercent: 20,
          affiliateName: "",
          maxRedemptions: 100,
          expiresAt: ""
        });
        await fetchPromos();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleToggleStatus = async (promo: PromoCode) => {
    const nextStatus = promo.status === "active" ? "disabled" : "active";
    try {
      const res = await fetch("/api/admin-v2/promos", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: promo.id, status: nextStatus })
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: `Code '${promo.code}' is now ${nextStatus}.` });
        await fetchPromos();
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`Delete code '${code}'? It will be marked in deleted_discount_codes.`)) return;

    try {
      const res = await fetch(`/api/admin-v2/promos?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchPromos();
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
            Dynamic Promo &amp; Affiliate Engine
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Percentage / Fixed USD discounts, redemption limits, and affiliate commission attribution.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button onClick={() => setShowCreateModal(true)} className="btn btn-primary btn-sm">
            <Plus size={14} />
            <span>Create Promo Code</span>
          </button>
          <button onClick={fetchPromos} className="btn btn-secondary btn-sm" disabled={loading}>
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

      {/* Promos Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Affiliate Partner</th>
                <th>Commission</th>
                <th>Redemptions</th>
                <th>Expiration</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {promos.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 800, color: "var(--tech-cyan)", fontFamily: "monospace", fontSize: "14px" }}>
                    {p.code}
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>
                      {p.discount_type === "fixed" ? `$${p.discount_amount}` : `${p.discount_percent}%`}
                    </span>
                    <span style={{ fontSize: "11px", color: "var(--admin-text-dim)", marginLeft: "4px" }}>
                      ({p.discount_type})
                    </span>
                  </td>
                  <td>
                    {p.affiliate_name ? (
                      <span style={{ fontWeight: 600 }}>{p.affiliate_name}</span>
                    ) : (
                      <span style={{ color: "var(--admin-text-dim)", fontSize: "12px" }}>Direct (None)</span>
                    )}
                  </td>
                  <td>
                    {p.commission_percent ? (
                      <span className="badge badge-tech-blue">{p.commission_percent}% Net</span>
                    ) : (
                      <span style={{ color: "var(--admin-text-dim)", fontSize: "12px" }}>0%</span>
                    )}
                  </td>
                  <td>
                    <span style={{ fontWeight: 700 }}>{p.redemption_count || 0}</span>
                    <span style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                      {" "}/ {p.max_redemptions || "∞"}
                    </span>
                  </td>
                  <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                    {p.expires_at ? new Date(p.expires_at).toLocaleDateString() : "Never (Perpetual)"}
                  </td>
                  <td>
                    <button
                      onClick={() => handleToggleStatus(p)}
                      className={`badge ${p.status === "active" ? "badge-success" : "badge-danger"}`}
                      style={{ cursor: "pointer", border: "none" }}
                      title="Click to toggle active/disabled"
                    >
                      {p.status}
                    </button>
                  </td>
                  <td>
                    <button
                      onClick={() => handleDelete(p.id, p.code)}
                      className="btn btn-danger btn-sm"
                      title="Safe Delete Code"
                    >
                      <Trash2 size={13} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Create Promo Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Create Dynamic Promo Code</div>
              <button onClick={() => setShowCreateModal(false)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleCreate}>
              <div className="form-group">
                <label className="form-label">Code (Uppercase Alphanumeric)</label>
                <input
                  type="text"
                  className="form-input"
                  style={{ textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700 }}
                  value={newCode.code}
                  onChange={(e) => setNewCode({ ...newCode, code: e.target.value.toUpperCase() })}
                  placeholder="e.g. VIP2026, SUMMER25"
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Discount Type</label>
                  <select
                    className="form-select"
                    value={newCode.discountType}
                    onChange={(e) => setNewCode({ ...newCode, discountType: e.target.value as any })}
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed USD ($)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label className="form-label">
                    {newCode.discountType === "percentage" ? "Discount Percentage (%)" : "Fixed Discount ($ USD)"}
                  </label>
                  <input
                    type="number"
                    className="form-input"
                    value={newCode.discountType === "percentage" ? newCode.discountPercent : newCode.discountAmount}
                    onChange={(e) =>
                      newCode.discountType === "percentage"
                        ? setNewCode({ ...newCode, discountPercent: Number(e.target.value) })
                        : setNewCode({ ...newCode, discountAmount: Number(e.target.value) })
                    }
                    min={0}
                    max={newCode.discountType === "percentage" ? 100 : 10000}
                    required
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Affiliate Partner (Optional)</label>
                  <input
                    type="text"
                    className="form-input"
                    value={newCode.affiliateName}
                    onChange={(e) => setNewCode({ ...newCode, affiliateName: e.target.value })}
                    placeholder="e.g. Hasan Rayan"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Affiliate Commission (%)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newCode.commissionPercent}
                    onChange={(e) => setNewCode({ ...newCode, commissionPercent: Number(e.target.value) })}
                    min={0}
                    max={100}
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">Max Redemptions</label>
                  <input
                    type="number"
                    className="form-input"
                    value={newCode.maxRedemptions}
                    onChange={(e) => setNewCode({ ...newCode, maxRedemptions: Number(e.target.value) })}
                    min={1}
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Expires At (Optional)</label>
                  <input
                    type="date"
                    className="form-input"
                    value={newCode.expiresAt}
                    onChange={(e) => setNewCode({ ...newCode, expiresAt: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setShowCreateModal(false)} className="btn btn-secondary btn-sm">
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary btn-sm">
                  Save Promo Code
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
