"use client";

import React, { useEffect, useState } from "react";
import {
  ShoppingBag,
  Edit2,
  Trash2,
  ExternalLink,
  RefreshCw,
  CheckCircle,
  AlertCircle,
  Archive
} from "lucide-react";

interface Product {
  id: string;
  name_en: string;
  name_ar: string;
  category: string;
  type: string;
  price_usd: number;
  original_price_usd?: number | null;
  capacity: number;
  whop_url: string;
  is_active: boolean;
  delivery_note_en?: string;
  delivery_note_ar?: string;
}

export default function CatalogPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; msg: string } | null>(null);
  const [categoryFilter, setCategoryFilter] = useState("all");

  const fetchCatalog = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin-v2/catalog");
      const data = await res.json();
      if (data.ok) {
        setProducts(data.products || []);
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: "Failed to fetch catalog." });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCatalog();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    try {
      const res = await fetch("/api/admin-v2/catalog", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editingProduct.id,
          nameEn: editingProduct.name_en,
          nameAr: editingProduct.name_ar,
          priceUsd: Number(editingProduct.price_usd),
          originalPriceUsd: editingProduct.original_price_usd ? Number(editingProduct.original_price_usd) : null,
          capacity: Number(editingProduct.capacity),
          isActive: editingProduct.is_active,
          whopUrl: editingProduct.whop_url,
          deliveryNoteEn: editingProduct.delivery_note_en,
          deliveryNoteAr: editingProduct.delivery_note_ar
        })
      });

      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        setEditingProduct(null);
        await fetchCatalog();
      } else {
        setFeedback({ type: "error", msg: data.error || "Update failed." });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm(`Are you sure you want to delete '${id}'? (Deletion is blocked if orders exist)`)) return;

    try {
      const res = await fetch(`/api/admin-v2/catalog?id=${encodeURIComponent(id)}`, {
        method: "DELETE"
      });
      const data = await res.json();
      if (data.ok) {
        setFeedback({ type: "success", msg: data.message });
        await fetchCatalog();
      } else {
        setFeedback({ type: "error", msg: data.error });
      }
    } catch (err: any) {
      setFeedback({ type: "error", msg: err.message });
    }
  };

  const filteredProducts = products.filter((p) => {
    if (categoryFilter === "all") return true;
    return p.category === categoryFilter;
  });

  return (
    <div>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "24px" }}>
        <div>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--admin-text-main)" }}>
            Marketplace Catalog &amp; Pricing Manager
          </h2>
          <p style={{ fontSize: "13px", color: "var(--admin-text-dim)", marginTop: "2px" }}>
            18 active catalog offerings, live USD server truth &amp; Whop checkout sync.
          </p>
        </div>
        <button onClick={fetchCatalog} className="btn btn-secondary btn-sm" disabled={loading}>
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>Refresh Catalog</span>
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

      {/* Category Filter Tabs */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        {["all", "academy", "agents", "skills", "accounts", "free"].map((cat) => (
          <button
            key={cat}
            onClick={() => setCategoryFilter(cat)}
            className={`btn btn-sm ${categoryFilter === cat ? "btn-primary" : "btn-secondary"}`}
            style={{ textTransform: "capitalize" }}
          >
            {cat === "all" ? `All Offerings (${products.length})` : cat}
          </button>
        ))}
      </div>

      {/* Catalog Table */}
      <div className="data-card">
        <div className="table-responsive">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Product ID</th>
                <th>Title (EN / AR)</th>
                <th>Category</th>
                <th>USD Price</th>
                <th>Capacity</th>
                <th>Status</th>
                <th>Whop URL</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredProducts.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700, color: "var(--tech-cyan)", fontFamily: "monospace" }}>
                    {p.id}
                  </td>
                  <td>
                    <div style={{ fontWeight: 600, color: "var(--admin-text-main)" }}>{p.name_en}</div>
                    <div style={{ fontSize: "11px", color: "var(--admin-text-dim)" }} dir="rtl">{p.name_ar}</div>
                  </td>
                  <td>
                    <span className="badge badge-tech-blue">{p.category}</span>
                  </td>
                  <td>
                    <span style={{ fontSize: "16px", fontWeight: 800, color: "var(--admin-text-main)" }}>
                      ${p.price_usd}
                    </span>
                    {p.original_price_usd && (
                      <span style={{ fontSize: "11px", color: "var(--admin-text-dim)", textDecoration: "line-through", marginLeft: "6px" }}>
                        ${p.original_price_usd}
                      </span>
                    )}
                  </td>
                  <td style={{ fontSize: "13px" }}>{p.capacity}</td>
                  <td>
                    <span className={`badge ${p.is_active ? "badge-success" : "badge-danger"}`}>
                      {p.is_active ? "Active" : "Archived"}
                    </span>
                  </td>
                  <td>
                    {p.whop_url ? (
                      <a href={p.whop_url} target="_blank" rel="noopener noreferrer" style={{ color: "var(--tech-cyan)", display: "inline-flex", alignItems: "center", gap: "4px", fontSize: "12px", textDecoration: "none" }}>
                        <span>Whop</span>
                        <ExternalLink size={12} />
                      </a>
                    ) : (
                      <span style={{ color: "var(--admin-text-dim)", fontSize: "12px" }}>Direct</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: "flex", gap: "6px" }}>
                      <button
                        onClick={() => setEditingProduct(p)}
                        className="btn btn-secondary btn-sm"
                        title="Edit Price & Details"
                      >
                        <Edit2 size={13} />
                        <span>Edit</span>
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="btn btn-danger btn-sm"
                        title="Safe Delete Protection"
                      >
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

      {/* Edit Product Modal */}
      {editingProduct && (
        <div className="modal-overlay" onClick={() => setEditingProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title">Edit Product: {editingProduct.id}</div>
              <button onClick={() => setEditingProduct(null)} className="modal-close-btn">✕</button>
            </div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label className="form-label">English Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={editingProduct.name_en}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name_en: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Arabic Name</label>
                <input
                  type="text"
                  className="form-input"
                  dir="rtl"
                  value={editingProduct.name_ar}
                  onChange={(e) => setEditingProduct({ ...editingProduct, name_ar: e.target.value })}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div className="form-group">
                  <label className="form-label">USD Price</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingProduct.price_usd}
                    onChange={(e) => setEditingProduct({ ...editingProduct, price_usd: Number(e.target.value) })}
                    min={0}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Capacity / Seats</label>
                  <input
                    type="number"
                    className="form-input"
                    value={editingProduct.capacity}
                    onChange={(e) => setEditingProduct({ ...editingProduct, capacity: Number(e.target.value) })}
                    min={1}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Whop Checkout URL</label>
                <input
                  type="url"
                  className="form-input"
                  value={editingProduct.whop_url || ""}
                  onChange={(e) => setEditingProduct({ ...editingProduct, whop_url: e.target.value })}
                  placeholder="https://whop.com/..."
                />
              </div>

              <div className="form-group">
                <label className="form-label">Active Status</label>
                <select
                  className="form-select"
                  value={editingProduct.is_active ? "true" : "false"}
                  onChange={(e) => setEditingProduct({ ...editingProduct, is_active: e.target.value === "true" })}
                >
                  <option value="true">Active (Visible in Catalog)</option>
                  <option value="false">Archived (Hidden from Sales)</option>
                </select>
              </div>

              <div className="modal-footer">
                <button type="button" onClick={() => setEditingProduct(null)} className="btn btn-secondary btn-sm">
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
    </div>
  );
}
