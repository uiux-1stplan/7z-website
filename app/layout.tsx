import React from "react";
import Script from "next/script";
import "../assets/css/content-shield.css";
import "./admin/admin.css";
import ContentProtectionRoute from "./content-protection-route";

export const metadata = {
  title: "7Z Magic — Admin Portal v2",
  description: "Next.js Unified Enterprise Admin System",
  robots: "noindex, nofollow",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body className="admin-body">
        <Script src="/assets/js/content-shield.js?v=4" strategy="beforeInteractive" />
        <ContentProtectionRoute />
        {children}
      </body>
    </html>
  );
}
