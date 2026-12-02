"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Receipt,
  ShoppingBag,
  TicketPercent,
  GraduationCap,
  Users,
  Sparkles,
  Inbox,
  Briefcase,
  ShieldCheck,
  Sun,
  Moon,
  ExternalLink,
  Lock,
  LogOut
} from "lucide-react";
import { ClerkProvider, UserButton, useClerk, useUser } from "@clerk/nextjs";

const NAV_ITEMS = [
  { href: "/admin", label: "01. Overview", icon: LayoutDashboard },
  { href: "/admin/orders", label: "02. Orders & Receipts", icon: Receipt },
  { href: "/admin/catalog", label: "03. Catalog Manager", icon: ShoppingBag },
  { href: "/admin/promos", label: "04. Promo Engine", icon: TicketPercent },
  { href: "/admin/academy", label: "05. Academy Builder", icon: GraduationCap },
  { href: "/admin/students", label: "06. Students & Access", icon: Users },
  { href: "/admin/talent", label: "07. Talent Hub", icon: Sparkles },
  { href: "/admin/leads", label: "08. Leads & Vault", icon: Inbox },
  { href: "/admin/clients", label: "09. Clients & Vault", icon: Briefcase },
  { href: "/admin/security", label: "10. Security & Logs", icon: ShieldCheck },
];

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ClerkProvider>
      <AdminLayoutInner>{children}</AdminLayoutInner>
    </ClerkProvider>
  );
}

function AdminLayoutInner({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const { user, isLoaded } = useUser();
  const { signOut } = useClerk();
  const [signingOut, setSigningOut] = useState(false);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await fetch("/api/private-auth/admin-logout", {
        method: "POST",
        credentials: "include",
      }).catch(() => {});
      await signOut({ redirectUrl: "/admin/sign-in" });
    } catch {
      window.location.assign("/admin/sign-in");
    } finally {
      setSigningOut(false);
    }
  };
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const saved = localStorage.getItem("7z_admin_theme") as "dark" | "light" | null;
    if (saved) {
      setTheme(saved);
      document.documentElement.setAttribute("data-theme", saved);
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    setTheme(nextTheme);
    localStorage.setItem("7z_admin_theme", nextTheme);
    document.documentElement.setAttribute("data-theme", nextTheme);
  };

  const getPageTitle = () => {
    const active = NAV_ITEMS.find((item) =>
      item.href === "/admin" ? pathname === "/admin" : pathname.startsWith(item.href)
    );
    return active ? active.label : "7Z Magic Command Center";
  };

  return (
    <div className="admin-layout">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <div>
            <div className="brand-badge">7Z MAGIC v2</div>
            <div style={{ fontSize: "14px", fontWeight: "800", color: "var(--admin-text-main)", marginTop: "4px" }}>
              Enterprise Admin
            </div>
          </div>
        </div>

        <nav className="sidebar-nav">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`nav-item ${isActive ? "active" : ""}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "8px", height: "8px", borderRadius: "50%", backgroundColor: "var(--status-success)" }}></span>
            <span style={{ fontSize: "11px", color: "var(--admin-text-dim)", fontWeight: 600 }}>SYSTEM LIVE</span>
          </div>
          <Link
            href="https://7z-magic.com"
            target="_blank"
            rel="noopener noreferrer"
            style={{ color: "var(--admin-text-muted)", display: "flex", alignItems: "center" }}
            title="Open Public Site"
          >
            <ExternalLink size={15} />
          </Link>
        </div>
      </aside>

      {/* Main Container */}
      <main className="admin-main">
        {/* Topbar */}
        <header className="admin-topbar">
          <h1 className="topbar-title">{getPageTitle()}</h1>
          <div className="topbar-actions">
            <button
              onClick={toggleTheme}
              className="theme-toggle-btn"
              title="Toggle Dark / Light Theme"
            >
              {theme === "dark" ? (
                <>
                  <Sun size={15} color="var(--tech-cyan)" />
                  <span>Light Mode</span>
                </>
              ) : (
                <>
                  <Moon size={15} color="var(--tech-blue)" />
                  <span>Dark Mode</span>
                </>
              )}
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "10px", padding: "5px 12px", borderRadius: "8px", backgroundColor: "var(--admin-card)", border: "1px solid var(--admin-border)", fontSize: "12px", color: "var(--admin-text-main)" }}>
              <Lock size={13} color="var(--tech-cyan)" />
              <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2 }}>
                <span style={{ fontWeight: 700 }}>
                  {isLoaded && user ? (user.fullName || user.primaryEmailAddress?.emailAddress || "Admin") : "Admin Session"}
                </span>
                <span style={{ fontSize: "10px", color: "var(--tech-cyan)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
                  {String((user?.publicMetadata as Record<string, unknown> | undefined)?.role || "SUPER ADMIN")}
                </span>
              </div>
              <UserButton afterSignOutUrl="/admin/sign-in" />
              <button
                type="button"
                title="Sign Out"
                onClick={handleSignOut}
                disabled={signingOut}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                  padding: "4px 8px",
                  borderRadius: "6px",
                  border: "1px solid var(--admin-border)",
                  backgroundColor: "transparent",
                  color: "var(--admin-text-muted)",
                  cursor: signingOut ? "wait" : "pointer",
                  fontSize: "11px",
                  fontWeight: 600
                }}
              >
                <LogOut size={13} />
                <span>{signingOut ? "Signing Out..." : "Sign Out"}</span>
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Content */}
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
