import React from "react";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { verifyAdminSession } from "@/lib/admin/auth";
import AdminShell from "./_components/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const headerList = await headers();
  const pathname = headerList.get("x-z7-pathname") || "";
  const isSignIn = pathname.startsWith("/admin/sign-in");

  if (isSignIn) {
    return <>{children}</>;
  }

  const adminUser = await verifyAdminSession();
  if (!adminUser) {
    redirect("/admin/sign-in");
  }

  return <AdminShell>{children}</AdminShell>;
}
