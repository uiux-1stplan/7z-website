"use client";

import React, { useEffect, useState } from "react";
import {
  Sparkles,
  Download,
  CheckCircle,
  XCircle,
  RefreshCw,
  AlertCircle,
  ExternalLink,
  Percent,
  TrendingUp,
  DollarSign
} from "lucide-react";

interface TalentPartner {
  id: number;
  full_name: string;
  role: string;
  email: string;
  whatsapp: string;
  social_handle: string;
  promo_code: string;
  notes?: string;
  status: string;
  commission_rate: number;
  sales_count: number;
  net_revenue_usd: number;
  total_payout_usd: number;
  created_at: string;
}

export default function TalentHubPage() {
  const [partners, setPartners] = useState<TalentPartner[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState<string>("all");
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchTalent = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/talent");
      const data = await res.json();
      if (data.ok) {
        setPartners(data.partners || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to load talent partners." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTalent();
  }, []);

  const handleAction = async (applicationId: number, action: "approve" | "reject") => {
    setActionLoading(applicationId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin-v2/talent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ applicationId, action, commissionRate: 20 })
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchTalent();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredPartners = partners.filter((p) => {
    if (filterTab === "all") return true;
    if (filterTab === "pending") return p.status === "NEW_APPLICATION" || p.status === "pending";
    if (filterTab === "approved") return p.status === "APPROVED";
    if (filterTab === "rejected") return p.status === "REJECTED";
    return true;
  });

  const totalSales = partners.reduce((acc, p) => acc + (p.sales_count || 0), 0);
  const totalNetRevenue = partners.reduce((acc, p) => acc + Number(p.net_revenue_usd || 0), 0);
  const pendingCount = partners.filter((p) => p.status === "NEW_APPLICATION" || p.status === "pending").length;

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Talent &amp; Influencer Partnership Hub
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Review creator applications, auto-generate 15% VIP codes, track 20%–25% step-up commissions &amp; export statements.
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <a href="/api/admin-v2/talent?export=csv" className="btn btn-secondary btn-sm" download>
            <Download size={14} />
            <span>Export Monthly Payout Statements</span>
          </a>
          <button onClick={fetchTalent} className="btn btn-secondary btn-sm" disabled={loading}>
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
          <div className="kpi-title">Total Attributed Sales</div>
          <div className="kpi-value">{totalSales}</div>
          <div className="kpi-sub">Across all partner promo codes</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Attributed Net Revenue</div>
          <div className="kpi-value">${totalNetRevenue.toLocaleString()}</div>
          <div className="kpi-sub">Verified orders from creator links</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Pending Applications</div>
          <div className="kpi-value" style={{ color: pendingCount > 0 ? "var(--tech-cyan)" : "inherit" }}>
            {pendingCount}
          </div>
          <div className="kpi-sub">Awaiting review from /talent-partnership</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-title">Commission Tiers</div>
          <div className="kpi-value" style={{ fontSize: "22px" }}>20% → 25%</div>
          <div className="kpi-sub">Auto step-up at 250+ course sales</div>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
        {["all", "pending", "approved", "rejected"].map((tab) => (
          <button
            key={tab}
            onClick={() => setFilterTab(tab)}
            className={`btn btn-sm ${filterTab === tab ? "btn-primary" : "btn-secondary"}`}
            style={{ textTransform: "capitalize" }}
          >
            {tab === "all" ? "All Talent Partners" : tab === "pending" ? "New Applications" : tab}
          </button>
        ))}
      </div>

      {/* Partners Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Creator / Partner</th>
                <th>Handle &amp; Contact</th>
                <th>Role / Niche</th>
                <th>Promo Code</th>
                <th>Sales Attributed</th>
                <th>Net Revenue</th>
                <th>Commission Tier</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredPartners.length > 0 ? (
                filteredPartners.map((p) => {
                  const rate = (p.sales_count || 0) > 250 ? 25 : p.commission_rate || 20;
                  const estimatedPayout = (((p.net_revenue_usd || 0) * rate) / 100).toFixed(2);

                  return (
                    <tr key={p.id}>
                      <td>
                        <div style={{ fontWeight: 700 }}>{p.full_name}</div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                          Applied: {new Date(p.created_at).toLocaleDateString()}
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: "var(--tech-cyan)" }}>{p.social_handle}</div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{p.email}</div>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>WA: {p.whatsapp}</div>
                      </td>
                      <td style={{ fontSize: "13px" }}>{p.role}</td>
                      <td>
                        <span className="badge badge-tech-blue">{p.promo_code}</span>
                        <div style={{ fontSize: "10.5px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
                          15% Audience VIP
                        </div>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700 }}>{p.sales_count || 0}</span>
                      </td>
                      <td>
                        <span style={{ fontWeight: 700 }}>${p.net_revenue_usd || 0}</span>
                      </td>
                      <td>
                        <span className={`badge ${rate >= 25 ? "badge-success" : "badge-info"}`}>
                          {rate}% Net ({rate >= 25 ? "VIP 250+ Tier" : "Standard Tier"})
                        </span>
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
                          Est. Payout: ${estimatedPayout}
                        </div>
                      </td>
                      <td>
                        <span
                          className={`badge ${
                            p.status === "APPROVED" ? "badge-success" : p.status === "REJECTED" ? "badge-danger" : "badge-info"
                          }`}
                        >
                          {p.status}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", gap: "6px" }}>
                          {p.status !== "APPROVED" && (
                            <button
                              onClick={() => handleAction(p.id, "approve")}
                              disabled={actionLoading === p.id}
                              className="btn btn-success btn-sm"
                              title="Approve Partner & Generate 15% VIP Promo Code"
                            >
                              <CheckCircle size={13} />
                              <span>{actionLoading === p.id ? "Approving..." : "Approve"}</span>
                            </button>
                          )}
                          {p.status !== "REJECTED" && (
                            <button
                              onClick={() => handleAction(p.id, "reject")}
                              disabled={actionLoading === p.id}
                              className="btn btn-danger btn-sm"
                              title="Reject Application"
                            >
                              <XCircle size={13} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", padding: "40px", color: "var(--admin-text-muted)" }}>
                    No talent partners matching criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
