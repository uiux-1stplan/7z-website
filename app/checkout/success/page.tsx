"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

function SuccessContent() {
  const searchParams = useSearchParams();
  const [orderRef, setOrderRef] = useState<string>("");
  const [isAr, setIsAr] = useState<boolean>(true);

  useEffect(() => {
    try {
      setIsAr(localStorage.getItem("7z_lang") !== "en");
      const qOrder = searchParams.get("order") || "";
      if (qOrder) {
        setOrderRef(qOrder);
      } else {
        const raw = sessionStorage.getItem("7z_checkout_session");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.orderId) setOrderRef(parsed.orderId);
        }
      }
    } catch {}
  }, [searchParams]);

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-[#F8F9FA] dark:bg-[#090A0C] text-slate-900 dark:text-slate-100 flex items-center justify-center px-4 py-12"
    >
      <div className="max-w-lg w-full rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-8 text-center space-y-5 shadow-lg">
        <div className="w-14 h-14 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto text-2xl font-bold">
          ✓
        </div>
        <h1 className="text-xl font-extrabold">
          {isAr ? "تم تأكيد طلبك بنجاح!" : "Order Confirmed!"}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          {isAr
            ? "شكراً لانضمامك إلى 7Z Nexus. تم إرسال تفاصيل الوصول وبطاقة السينما إلى بريدك الإلكتروني."
            : "Thank you for joining 7Z Nexus. Your access details and Cinema Pass have been sent to your email."}
        </p>
        {orderRef ? (
          <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 p-4">
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {isAr ? "رقم المرجع" : "Order Reference"}
            </p>
            <p className="font-mono font-bold text-sm mt-1">{orderRef}</p>
          </div>
        ) : null}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <a
            href="https://nexus.7z-magic.com/student-access"
            className="px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition"
          >
            {isAr ? "الدخول إلى بوابة الطلاب" : "Go to Student Portal"}
          </a>
          <Link
            href="/"
            className="px-6 py-3 rounded-full border border-slate-200 dark:border-slate-700 text-xs font-bold hover:border-[#2563EB] transition"
          >
            {isAr ? "العودة للمتجر" : "Back to Store"}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#090A0C]" />}>
      <SuccessContent />
    </Suspense>
  );
}
