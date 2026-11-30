import React from "react";
import "./admin/admin.css";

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
      <body className="admin-body">{children}</body>
    </html>
  );
}
