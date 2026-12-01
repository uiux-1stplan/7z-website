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
    <div dir={isAr ? "rtl" : "ltr"} className="ck-page">
      <main className="ck-main">
        <div className="ck-card" style={{ maxWidth: "560px", margin: "40px auto", textAlign: "center" }}>
          <h1 className="ck-title">
            {isAr ? "✓ تم تأكيد طلبك بنجاح!" : "✓ Order Confirmed!"}
          </h1>
          <p className="ck-muted">
            {isAr
              ? "شكراً لانضمامك إلى 7Z Nexus. تم إرسال تفاصيل الوصول وبطاقة السينما إلى بريدك الإلكتروني."
              : "Thank you for joining 7Z Nexus. Your access details and Cinema Pass have been sent to your email."}
          </p>
          {orderRef ? (
            <>
              <div className="ck-divider" />
              <div className="ck-info-item">
                <div className="ck-muted">{isAr ? "رقم المرجع" : "Order Reference"}</div>
                <strong className="ck-mono">{orderRef}</strong>
              </div>
            </>
          ) : null}
          <div className="ck-divider" />
          <div className="ck-local-box">
            <a href="https://nexus.7z-magic.com/student-access" className="ck-btn-primary">
              {isAr ? "الدخول إلى بوابة الطلاب" : "Go to Student Portal"}
            </a>
            <Link href="/" className="ck-btn-pill">
              {isAr ? "العودة للمتجر" : "Back to Store"}
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="ck-page" />}>
      <SuccessContent />
    </Suspense>
  );
}
