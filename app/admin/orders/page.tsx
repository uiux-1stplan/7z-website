"use client";

import React, { useEffect, useState } from "react";
import {
  Search,
  Filter,
  CheckCircle,
  XCircle,
  Eye,
  RefreshCw,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  Trash2
} from "lucide-react";

interface Order {
  id: number;
  seat_number: number;
  full_name: string;
  email: string;
  phone: string;
  payment_status: string;
  payment_provider: string;
  payment_reference: string;
  coupon_code: string;
  price_usd: number;
  price_jod: number;
  affiliate_name: string;
  receipt_url: string;
  receipt_name: string;
  course_id: string;
  created_at: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedReceipt, setSelectedReceipt] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/orders");
      const json = await res.json();
      if (json.ok) {
        setOrders(json.orders || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to fetch orders." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

  const handleDeleteOrder = async (orderId: number) => {
    if (pendingDeleteId !== orderId) {
      setPendingDeleteId(orderId);
      return;
    }
    setPendingDeleteId(null);
    setActionLoading(orderId);
    try {
      const res = await fetch(`/api/admin-v2/orders?id=${orderId}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (res.ok && data.ok) {
        setOrders((prev) => prev.filter((o) => o.id !== orderId));
        setToast({ type: "success", msg: `Order #${orderId} deleted.` });
        await fetchOrders();
      } else {
        setToast({ type: "error", msg: data.error || `Failed to delete order (HTTP ${res.status}).` });
      }
    } catch (err: any) {
      setToast({ type: "error", msg: err?.message || "Failed to delete order." });
    } finally {
      setActionLoading(null);
    }
  };

  const handleAction = async (orderId: number, action: "approve" | "reject") => {
    if (!confirm(`Are you sure you want to ${action.toUpperCase()} order #${orderId}?`)) return;

    setActionLoading(orderId);
    setFeedback(null);
    try {
      const res = await fetch("/api/admin-v2/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId, action })
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchOrders();
      } else {
        setFeedback({ type: "error", msg: data.error || `Failed to ${action} order.` });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message || "Network error occurred." });
    } finally {
      setActionLoading(null);
    }
  };

  const filteredOrders = orders.filter((o) => {
    const matchesStatus =
      filterStatus === "all"
        ? true
        : filterStatus === "pending"
        ? ["submitted", "pending_verification", "pending"].includes(o.payment_status?.toLowerCase())
        : o.payment_status?.toLowerCase() === filterStatus;

    const matchesSearch =
      !searchQuery ||
      o.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(o.id).includes(searchQuery) ||
      o.coupon_code?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesStatus && matchesSearch;
  });

  return (
    <div>
      {/* Page Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Financial Ledger &amp; Atomic Order Approval
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            CliQ (SANZI / +962797020089), Western Union &amp; Whop reconciliation.
          </p>
        </div>
        <button onClick={fetchOrders} className="btn btn-secondary btn-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Refresh Ledger</span>
        </button>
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

      {/* Filter Tabs & Search */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", gap: "16px", marginBottom: "20px" }}>
        <div style={{ display: "flex", gap: "8px" }}>
          {["all", "pending", "approved", "rejected"].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilterStatus(tab)}
              className={`btn btn-sm ${filterStatus === tab ? "btn-primary" : "btn-secondary"}`}
              style={{ textTransform: "capitalize" }}
            >
              {tab === "all" ? "All Orders" : tab === "pending" ? "Pending Verification" : tab}
            </button>
          ))}
        </div>

        <div style={{ position: "relative", minWidth: "260px" }}>
          <Search size={15} style={{ position: "absolute", left: "12px", top: "11px", color: "var(--admin-text-dim)" }} />
          <input
            type="text"
            placeholder="Search by student, email, code..."
            className="form-input"
            style={{ paddingLeft: "34px", paddingRight: "12px", height: "36px", fontSize: "13px" }}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      {/* Orders Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Order #</th>
                <th>Student</th>
                <th>Course</th>
                <th>Provider &amp; Ref</th>
                <th>Amount (USD / JOD)</th>
                <th>Promo Used</th>
                <th>Status</th>
                <th>Receipt</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length > 0 ? (
                filteredOrders.map((ord) => (
                  <tr key={ord.id}>
                    <td style={{ fontWeight: 800, color: "var(--tech-cyan)" }}>#{ord.id}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{ord.full_name}</div>
                      <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>{ord.email}</div>
                      {ord.phone && <div style={{ fontSize: "11px", color: "var(--tech-blue)" }}>{ord.phone}</div>}
                    </td>
                    <td style={{ fontSize: "13px" }}>{ord.course_id || "Course"}</td>
                    <td>
                      <span className="badge badge-tech-blue">{ord.payment_provider || "manual"}</span>
                      {ord.payment_reference && (
                        <div style={{ fontSize: "11px", color: "var(--admin-text-dim)", marginTop: "4px" }}>
                          Ref: {ord.payment_reference}
                        </div>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 700 }}>${ord.price_usd || 0}</div>
                      <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>
                        {ord.price_jod ? `${ord.price_jod} JOD` : ""}
                      </div>
                    </td>
                    <td>
                      {ord.coupon_code ? (
                        <span className="badge badge-info">{ord.coupon_code}</span>
                      ) : (
                        <span style={{ color: "var(--admin-text-dim)", fontSize: "12px" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          ord.payment_status === "approved" || ord.payment_status === "paid" || ord.payment_status === "verified"
                            ? "badge-success"
                            : ord.payment_status === "rejected"
                            ? "badge-danger"
                            : "badge-info"
                        }`}
                      >
                        {ord.payment_status}
                      </span>
                    </td>
                    <td>
                      {ord.receipt_url ? (
                        <button
                          onClick={() => setSelectedReceipt(ord.receipt_url)}
                          className="btn btn-secondary btn-sm"
                          title="Preview Uploaded Receipt"
                        >
                          <Eye size={13} />
                          <span>View</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: "11px", color: "var(--admin-text-dim)" }}>No Receipt</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: "6px" }}>
                        {ord.payment_status !== "approved" && ord.payment_status !== "verified" && (
                          <button
                            onClick={() => handleAction(ord.id, "approve")}
                            disabled={actionLoading === ord.id}
                            className="btn btn-success btn-sm"
                            title="1-Click Atomic Approve & Activate Student Access"
                          >
                            <CheckCircle size={13} />
                            <span>{actionLoading === ord.id ? "Approving..." : "Approve"}</span>
                          </button>
                        )}
                        {ord.payment_status !== "rejected" && (
                          <button
                            onClick={() => handleAction(ord.id, "reject")}
                            disabled={actionLoading === ord.id}
                            className="btn btn-danger btn-sm"
                            title="Reject Order"
                          >
                            <XCircle size={13} />
                            <span>Reject</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteOrder(ord.id)}
                          disabled={actionLoading === ord.id}
                          className="btn btn-danger btn-sm"
                          title={pendingDeleteId === ord.id ? "Click again to confirm delete" : "Delete Order"}
                        >
                          <Trash2 size={13} />
                          <span>{pendingDeleteId === ord.id ? "Confirm?" : "Delete"}</span>
                        </button>
                        {pendingDeleteId === ord.id && (
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="btn btn-secondary btn-sm"
                          >
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={9} style={{ textAlign: "center", padding: "40px", color: "var(--admin-text-muted)" }}>
                    No orders matching selected criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Receipt Inline Preview Modal */}
      {selectedReceipt && (
        <div className="modal-overlay" onClick={() => setSelectedReceipt(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Payment Receipt Preview</div>
              <button onClick={() => setSelectedReceipt(null)} className="modal-close-btn">✕</button>
            </div>
            <div style={{ textAlign: "center" }}>
              <img
                src={selectedReceipt}
                alt="Payment Receipt"
                style={{ maxWidth: "100%", maxHeight: "60vh", borderRadius: "8px", objectFit: "contain", border: "1px solid var(--admin-border)" }}
              />
            </div>
            <div className="modal-footer">
              <a href={selectedReceipt} target="_blank" rel="noopener noreferrer" className="btn btn-secondary btn-sm">
                <ExternalLink size={13} />
                <span>Open Original</span>
              </a>
              <button onClick={() => setSelectedReceipt(null)} className="btn btn-primary btn-sm">
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
