"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

export default function ContentProtectionRoute() {
  const pathname = usePathname();

  useEffect(() => {
    const path = (pathname || "").toLowerCase();
    const isAdmin = path === "/admin" || path.startsWith("/admin/");
    document.documentElement.classList.toggle("admin-shield-exempt", isAdmin);
  }, [pathname]);

  return null;
}
