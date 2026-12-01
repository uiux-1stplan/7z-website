"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";

interface CheckoutSessionData {
  orderId: string;
  productId: string;
  productTitle: string;
  fullName: string;
  email: string;
  phone?: string;
  country?: string;
  baseUsd: number;
  discountUsd: number;
  netUsd: number;
  appliedPromoCode?: string;
  paymentMethod: "whop" | "cliq" | "wu";
  purchaseUrl?: string;
  sessionId?: string;
}

export default function CheckoutPage() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [dark, setDark] = useState<boolean>(true);
  const [session, setSession] = useState<CheckoutSessionData | null>(null);
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [loaded, setLoaded] = useState<boolean>(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem("7z_lang");
      if (savedLang === "en" || savedLang === "ar") setLang(savedLang);
      const isDark = document.documentElement.classList.contains("dark") || localStorage.getItem("7z_theme") !== "light";
      setDark(isDark);
      document.documentElement.classList.toggle("dark", isDark);

      const raw = sessionStorage.getItem("7z_checkout_session");
      if (raw) {
        setSession(JSON.parse(raw));
      }
    } catch {
      // ignore storage errors
    } finally {
      setLoaded(true);
    }
  }, []);

  const isAr = lang === "ar";

  const toggleLang = () => {
    const next = isAr ? "en" : "ar";
    setLang(next);
    try {
      localStorage.setItem("7z_lang", next);
    } catch {}
  };

  const toggleTheme = () => {
    const next = !dark;
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("7z_theme", next ? "dark" : "light");
    } catch {}
  };

  return (
    <div
      dir={isAr ? "rtl" : "ltr"}
      className="min-h-screen bg-[#F8F9FA] dark:bg-[#090A0C] text-slate-900 dark:text-slate-100 transition-colors duration-300"
    >
      {/* Top Bar */}
      <header className="border-b border-slate-200 dark:border-slate-800/80 bg-white/80 dark:bg-[#090A0C]/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-sm tracking-tight">
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#2563EB] text-white font-black text-xs">
                7Z
              </span>
              <span>7Z NEXUS</span>
            </Link>
            <span className="text-slate-300 dark:text-slate-700">|</span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {isAr ? "إتمام الدفع الآمن" : "Secure Checkout"}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleLang}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] transition"
            >
              {isAr ? "EN" : "AR"}
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 dark:border-slate-700 hover:border-[#2563EB] transition"
            >
              {dark ? (isAr ? "نهاري" : "Light") : isAr ? "ليلي" : "Dark"}
            </button>
            <Link
              href="/"
              className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 transition"
            >
              {isAr ? "العودة للمتجر" : "Back to Store"}
            </Link>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {!loaded ? (
          <div className="py-20 text-center text-sm text-slate-500 dark:text-slate-400">
            {isAr ? "جاري تحميل بيانات الطلب..." : "Loading checkout session..."}
          </div>
        ) : !session ? (
          <div className="max-w-lg mx-auto rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/70 p-8 text-center space-y-4">
            <h1 className="text-lg font-bold">
              {isAr ? "لا توجد جلسة دفع نشطة" : "No Active Checkout Session"}
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {isAr
                ? "يرجى اختيار المنتج وإدخال بياناتك من المتجر للمتابعة إلى صفحة الدفع."
                : "Please select a product and enter your registration details from the marketplace."}
            </p>
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition"
            >
              {isAr ? "الانتقال إلى المتجر" : "Go to Marketplace"}
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left / Top Column: Order Summary */}
            <section className="lg:col-span-4 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-6 space-y-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[#2563EB] dark:text-[#38BDF8] font-bold">
                    {isAr ? "ملخص الطلب" : "Order Summary"}
                  </p>
                  <h1 className="text-base font-bold mt-1">{session.productTitle}</h1>
                </div>
              </div>

              <div className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? "رقم المرجع" : "Order Ref"}</span>
                  <span className="font-mono font-semibold">{session.orderId}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? "الاسم" : "Customer"}</span>
                  <span className="font-semibold">{session.fullName}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? "البريد الإلكتروني" : "Email"}</span>
                  <span className="font-semibold truncate max-w-[190px]">{session.email}</span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500 dark:text-slate-400">{isAr ? "السعر الأساسي" : "Base Price"}</span>
                  <span>${Number(session.baseUsd || session.netUsd).toFixed(2)} USD</span>
                </div>
                {session.appliedPromoCode ? (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>
                      {isAr ? `كود الخصم (${session.appliedPromoCode})` : `Promo (${session.appliedPromoCode})`}
                    </span>
                    <span>-${Number(session.discountUsd || 0).toFixed(2)} USD</span>
                  </div>
                ) : null}
                <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-3 text-sm font-extrabold">
                  <span>{isAr ? "الإجمالي المستحق" : "Total Due"}</span>
                  <span className="text-[#2563EB] dark:text-[#38BDF8] text-lg">
                    ${Number(session.netUsd).toFixed(2)} USD
                  </span>
                </div>
              </div>

              <div className="rounded-2xl bg-slate-50 dark:bg-slate-800/60 p-3.5 text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                {isAr
                  ? "تتم معالجة الدفع بشكل مشفر ومباشر داخل منصة 7Z Nexus. فور إتمام الدفع يصلك تأكيد الوصول على بريدك الإلكتروني."
                  : "Your payment is processed securely inside 7Z Nexus. Instant access details are sent to your email upon completion."}
              </div>
            </section>

            {/* Right / Main Column: Spacious Payment Container */}
            <section className="lg:col-span-8 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 p-4 sm:p-6 shadow-sm">
              {session.paymentMethod === "whop" && session.purchaseUrl ? (
                <div className="relative min-h-[650px] w-full">
                  {!iframeLoaded && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-dashed border-slate-200 dark:border-slate-800">
                      <div className="w-8 h-8 rounded-full border-2 border-[#2563EB] border-t-transparent animate-spin" />
                      <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                        {isAr ? "جاري تحميل بوابة الدفع المؤمّنة..." : "Loading secure payment form..."}
                      </p>
                    </div>
                  )}
                  <iframe
                    src={session.purchaseUrl}
                    title="Whop Secure Checkout"
                    onLoad={() => setIframeLoaded(true)}
                    className="w-full min-h-[650px] rounded-2xl border-0 bg-white dark:bg-slate-900"
                    allow="payment *; clipboard-write *"
                  />
                </div>
              ) : (
                <div className="p-4 sm:p-6 space-y-5">
                  <h2 className="text-base font-bold">
                    {isAr ? "تعليمات التحويل المحلي (CliQ / Western Union)" : "Local Transfer Instructions"}
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {isAr
                      ? "تم تسجيل طلبك بنجاح. يرجى إتمام التحويل بالمبلغ الموضح في ملخص الطلب ثم المتابعة لتأكيد الطلب."
                      : "Your order is registered. Please complete the transfer for the amount shown in the summary and proceed to confirmation."}
                  </p>
                  <Link
                    href={`/checkout/success?order=${encodeURIComponent(session.orderId)}`}
                    className="inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#2563EB] hover:bg-blue-700 text-white text-xs font-bold transition"
                  >
                    {isAr ? "تم التحويل — المتابعة للتأكيد" : "Transfer Completed — Continue"}
                  </Link>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
