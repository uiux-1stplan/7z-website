"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  DollarSign,
  Users,
  Clock,
  Sparkles,
  Server,
  Mail,
  HardDrive,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw
} from "lucide-react";

interface OverviewData {
  kpis: {
    totalRevenueUsd: number;
    totalRevenueJod: number;
    pendingOrdersCount: number;
    activeStudentsCount: number;
    pendingTalentCount: number;
  };
  health: {
    database: { ok: boolean; latencyMs: number; error?: string };
    smtp: { ok: boolean; latencyMs: number; error?: string };
    blob: { ok: boolean; latencyMs: number; error?: string };
    overall: string;
  };
  recentOrders: Array<{
    id: number;
    full_name: string;
    email: string;
    course_id: string;
    payment_provider: string;
    payment_status: string;
    price_usd: number;
    created_at: string;
  }>;
}

export default function OverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchOverview = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin-v2/overview");
      const json = await res.json();
      if (json.ok) {
        setData(json);
      } else {
        setError(json.error || "Failed to load overview data.");
      }
    } catch (err: any) {
      setError(err.message || "Network error loading overview.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  if (loading && !data) {
    return (
      <div className="data-card" style={{ padding: "48px", textAlign: "center" }}>
        <RefreshCw className="animate-spin" size={24} color="var(--tech-cyan)" style={{ margin: "0 auto 16px" }} />
        <p style={{ color: "var(--admin-text-muted)" }}>Loading Live Command &amp; System Health...</p>
      </div>
    );
  }

  return (
    <div>
      {/* Top Banner & Refresh */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Live Command &amp; System Health
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            Real-time financial truth, system probes, and operations telemetry.
          </p>
        </div>
        <button onClick={fetchOverview} className="btn btn-secondary btn-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Refresh Telemetry</span>
        </button>
      </div>

      {error && (
        <div style={{ padding: "16px", borderRadius: "8px", backgroundColor: "var(--status-danger-bg)", border: "1px solid var(--status-danger)", color: "var(--status-danger)", marginBottom: "24px", fontSize: "14px" }}>
          ⚠️ {error}
        </div>
      )}

      {/* KPI Cards */}
      <div className="kpi-grid">
        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="kpi-title">Gross Revenue (Server Truth)</div>
            <DollarSign size={18} color="var(--tech-cyan)" />
          </div>
          <div className="kpi-value">${data?.kpis.totalRevenueUsd.toLocaleString() || "0"}</div>
          <div className="kpi-sub">
            ≈ {data?.kpis.totalRevenueJod.toLocaleString() || "0"} JOD (Rate 0.708)
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="kpi-title">Pending Orders</div>
            <Clock size={18} color={data?.kpis.pendingOrdersCount ? "var(--tech-cyan)" : "var(--admin-text-dim)"} />
          </div>
          <div className="kpi-value">{data?.kpis.pendingOrdersCount || 0}</div>
          <div className="kpi-sub">
            <Link href="/admin/orders" style={{ color: "var(--tech-cyan)", textDecoration: "none" }}>
              Review CliQ &amp; WU receipts →
            </Link>
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="kpi-title">Active Academy Students</div>
            <Users size={18} color="var(--tech-blue)" />
          </div>
          <div className="kpi-value">{data?.kpis.activeStudentsCount || 0}</div>
          <div className="kpi-sub">
            <Link href="/admin/students" style={{ color: "var(--tech-cyan)", textDecoration: "none" }}>
              Manage access &amp; sessions →
            </Link>
          </div>
        </div>

        <div className="kpi-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div className="kpi-title">Talent Applications</div>
            <Sparkles size={18} color="var(--tech-cyan)" />
          </div>
          <div className="kpi-value">{data?.kpis.pendingTalentCount || 0}</div>
          <div className="kpi-sub">
            <Link href="/admin/talent" style={{ color: "var(--tech-cyan)", textDecoration: "none" }}>
              Approve partnerships →
            </Link>
          </div>
        </div>
      </div>

      {/* System Health Probes */}
      <div className="data-card">
        <div className="data-card-header">
          <div className="data-card-title">Live Infrastructure Health Probes</div>
          <span className={`badge ${data?.health.overall === "healthy" ? "badge-success" : "badge-danger"}`}>
            {data?.health.overall === "healthy" ? "ALL SYSTEMS OPERATIONAL" : "DEGRADED PERFORMANCE"}
          </span>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "16px", padding: "20px" }}>
          {/* Database */}
          <div style={{ padding: "16px", borderRadius: "10px", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Server size={20} color="var(--tech-cyan)" />
              <div>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--admin-text-main)" }}>Neon PostgreSQL</div>
                <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                  Latency: {data?.health.database.latencyMs || 0}ms
                </div>
              </div>
            </div>
            {data?.health.database.ok ? (
              <span className="badge badge-success"><CheckCircle2 size={12} /> Connected</span>
            ) : (
              <span className="badge badge-danger"><AlertTriangle size={12} /> Error</span>
            )}
          </div>

          {/* Zoho SMTP */}
          <div style={{ padding: "16px", borderRadius: "10px", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <Mail size={20} color="var(--tech-blue)" />
              <div>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--admin-text-main)" }}>Zoho SMTP Relay</div>
                <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                  creative@7z-magic.com · {data?.health.smtp.latencyMs || 0}ms
                </div>
              </div>
            </div>
            {data?.health.smtp.ok ? (
              <span className="badge badge-success"><CheckCircle2 size={12} /> Ready</span>
            ) : (
              <span className="badge badge-danger"><AlertTriangle size={12} /> Error</span>
            )}
          </div>

          {/* Vercel Blob */}
          <div style={{ padding: "16px", borderRadius: "10px", backgroundColor: "var(--admin-surface)", border: "1px solid var(--admin-border)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <HardDrive size={20} color="var(--tech-cyan)" />
              <div>
                <div style={{ fontSize: "14px", fontWeight: "700", color: "var(--admin-text-main)" }}>Vercel Blob Storage</div>
                <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                  Receipts &amp; Attachments · {data?.health.blob.latencyMs || 0}ms
                </div>
              </div>
            </div>
            {data?.health.blob.ok ? (
              <span className="badge badge-success"><CheckCircle2 size={12} /> Active</span>
            ) : (
              <span className="badge badge-danger"><AlertTriangle size={12} /> Error</span>
            )}
          </div>
        </div>
      </div>

      {/* Recent Orders Quick Review */}
      <div className="data-card">
        <div className="data-card-header">
          <div className="data-card-title">Recent Order Submissions</div>
          <Link href="/admin/orders" className="btn btn-secondary btn-sm">
            <span>View Full Ledger</span>
            <ArrowRight size={13} />
          </Link>
        </div>
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Student</th>
                <th>Course / Product</th>
                <th>Provider</th>
                <th>Amount (USD)</th>
                <th>Status</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.recentOrders && data.recentOrders.length > 0 ? (
                data.recentOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: 700, color: "var(--tech-cyan)" }}>#{ord.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ord.full_name}</div>
                      <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{ord.email}</div>
                    </td>
                    <td>{ord.course_id || "Course"}</td>
                    <td>
                      <span className="badge badge-tech-blue">{ord.payment_provider || "manual"}</span>
                    </td>
                    <td style={{ fontWeight: 700 }}>${ord.price_usd || 0}</td>
                    <td>
                      <span className={`badge ${ord.payment_status === "paid" || ord.payment_status === "verified" || ord.payment_status === "approved" ? "badge-success" : ord.payment_status === "rejected" ? "badge-danger" : "badge-info"}`}>
                        {ord.payment_status}
                      </span>
                    </td>
                    <td style={{ fontSize: "12px", color: "var(--admin-text-dim)" }}>
                      {new Date(ord.created_at).toLocaleDateString()}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} style={{ textAlign: "center", padding: "32px", color: "var(--admin-text-muted)" }}>
                    No recent orders found.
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
