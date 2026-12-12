"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";

interface CheckoutSessionData {
  orderId?: string;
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
  purchaseUrl?: string;
  sessionId?: string;
  lang?: "ar" | "en";
  theme?: "dark" | "light";
}

export default function CheckoutPage() {
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [dark, setDark] = useState<boolean>(true);
  const [session, setSession] = useState<CheckoutSessionData | null>(null);
  const [loaded, setLoaded] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<"whop" | "local">("whop");
  const [iframeLoaded, setIframeLoaded] = useState<boolean>(false);
  const [whopError, setWhopError] = useState<string>("");
  const [receiptUrl, setReceiptUrl] = useState<string>("");
  const [receiptName, setReceiptName] = useState<string>("");
  const [receiptType, setReceiptType] = useState<string>("");
  const [receiptStatus, setReceiptStatus] = useState<string>("");
  const [submittingLocal, setSubmittingLocal] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string>("");
  const [copiedKey, setCopiedKey] = useState<string>("");
  const whopInitRef = useRef<boolean>(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const qLang = params.get("lang");
      const qTheme = params.get("theme");

      const raw = sessionStorage.getItem("7z_checkout_session");
      let parsed: CheckoutSessionData | null = null;
      if (raw) {
        parsed = JSON.parse(raw);
        setSession(parsed);
      }

      const resolvedLang =
        qLang === "en" || qLang === "ar"
          ? qLang
          : parsed?.lang === "en" || parsed?.lang === "ar"
          ? parsed.lang
          : localStorage.getItem("7z_lang") === "en"
          ? "en"
          : "ar";
      setLang(resolvedLang);

      const resolvedDark =
        qTheme === "light"
          ? false
          : qTheme === "dark"
          ? true
          : parsed?.theme
          ? parsed.theme === "dark"
          : localStorage.getItem("7z_theme") !== "light";
      setDark(resolvedDark);
      document.documentElement.classList.toggle("dark", resolvedDark);
    } catch {
      // ignore
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    if (!session || activeTab !== "whop") return;
    if (session.purchaseUrl || whopInitRef.current) return;
    whopInitRef.current = true;

    (async () => {
      try {
        const res = await fetch("/api/marketplace/catalog", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: session.productId,
            promoCode: session.appliedPromoCode || "",
            fullName: session.fullName,
            email: session.email,
            phone: session.phone || "",
            country: session.country || "",
            theme: dark ? "dark" : "light",
          }),
        });
        const data = await res.json();
        if (!res.ok || !data?.ok || !data?.purchaseUrl) {
          throw new Error(data?.error || "Failed to initialize Whop checkout");
        }
        const updated: CheckoutSessionData = {
          ...session,
          orderId: data.orderId,
          purchaseUrl: data.purchaseUrl,
          sessionId: data.sessionId,
          netUsd: Number(data.netUsd ?? session.netUsd),
          discountUsd: Number(data.discountUsd ?? session.discountUsd),
          appliedPromoCode: data.appliedPromoCode || session.appliedPromoCode || "",
        };
        setSession(updated);
        try {
          sessionStorage.setItem("7z_checkout_session", JSON.stringify(updated));
        } catch {}
      } catch (err: unknown) {
        setWhopError(err instanceof Error ? err.message : "Whop initialization failed");
      }
    })();
  }, [session, activeTab, dark]);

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

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(""), 2000);
    } catch {}
  };

  const handleReceiptChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceiptUrl("");
    setReceiptType("");
    setReceiptName(file.name);
    setReceiptStatus(isAr ? "جاري رفع الإيصال..." : "Uploading receipt...");
    setLocalError("");
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === "string") resolve(reader.result);
          else reject(new Error("Could not read receipt file"));
        };
        reader.onerror = () => reject(new Error("Could not read receipt file"));
        reader.readAsDataURL(file);
      });
      const res = await fetch("/api/academy/upload-receipt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          fileBase64: dataUrl,
        }),
      });
      const data = await res.json();
      const uploadedReceiptUrl = data?.receiptUrl || data?.url || "";
      if (!res.ok || !uploadedReceiptUrl) {
        throw new Error(data?.error || (isAr ? "تعذر رفع الإيصال" : "Upload failed"));
      }
      setReceiptUrl(uploadedReceiptUrl);
      setReceiptType(data?.contentType || file.type || "application/octet-stream");
      setReceiptStatus(isAr ? "✓ تم رفع الإيصال بنجاح" : "✓ Receipt uploaded");
    } catch (err: unknown) {
      setReceiptStatus("");
      setLocalError(
        err instanceof Error ? err.message : isAr ? "تعذر رفع الإيصال" : "Failed to upload receipt"
      );
    }
  };

  const handleLocalSubmit = async () => {
    if (!session) return;
    setSubmittingLocal(true);
    setLocalError("");
    try {
      const res = await fetch("/api/academy/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseId: session.productId,
          fullName: session.fullName,
          email: session.email,
          phone: session.phone || "",
          city: session.country || "",
          promoCode: session.appliedPromoCode || "",
          paymentProvider: "CliQ / Western Union",
          language: lang,
          receiptUrl: receiptUrl || "",
          receiptName: receiptName || "receipt.jpg",
          receiptType: receiptType || "image/jpeg",
        }),
      });
      const data = await res.json();
      if (!res.ok || !data?.ok) {
        throw new Error(data?.error || (isAr ? "تعذر إرسال الطلب" : "Registration failed"));
      }
      const ref = data.reference || session.orderId || `7Z-${Date.now()}`;
      window.location.href = `/checkout/success?order=${encodeURIComponent(ref)}&method=local&lang=${lang}`;
    } catch (err: unknown) {
      setLocalError(
        err instanceof Error ? err.message : isAr ? "تعذر إرسال التحويل" : "Failed to submit transfer"
      );
    } finally {
      setSubmittingLocal(false);
    }
  };

  return (
    <div dir={isAr ? "rtl" : "ltr"} className="ck-page">
      <header className="ck-header">
        <div className="ck-header-inner">
          <Link href="/" className="ck-brand">
            <img
              src={dark ? "/assets/brand/nexus-on-dark.png" : "/assets/brand/nexus-on-light.png"}
              alt="7Z Nexus"
              className="ck-logo-img"
            />
            <span>{isAr ? "إتمام الدفع الآمن" : "Secure Checkout"}</span>
          </Link>

          <div className="ck-header-actions">
            <button type="button" onClick={toggleLang} className="ck-btn-pill">
              {isAr ? "EN" : "AR"}
            </button>
            <button type="button" onClick={toggleTheme} className="ck-btn-pill">
              {dark ? (isAr ? "نهاري" : "Light") : isAr ? "ليلي" : "Dark"}
            </button>
            <Link href="/" className="ck-btn-pill">
              {isAr ? "العودة للمتجر" : "Back to Store"}
            </Link>
          </div>
        </div>
      </header>

      <main className="ck-main">
        {!loaded ? (
          <div className="ck-card">
            <p className="ck-muted">{isAr ? "جاري تحميل بيانات الطلب..." : "Loading checkout session..."}</p>
          </div>
        ) : !session ? (
          <div className="ck-card">
            <h1 className="ck-title">{isAr ? "لا توجد جلسة دفع نشطة" : "No Active Checkout Session"}</h1>
            <p className="ck-muted">
              {isAr
                ? "يرجى اختيار المنتج وإدخال بياناتك من المتجر للمتابعة إلى صفحة الدفع."
                : "Please select a product and enter your registration details from the marketplace."}
            </p>
            <div className="ck-divider" />
            <Link href="/" className="ck-btn-primary">
              {isAr ? "الانتقال إلى المتجر" : "Go to Marketplace"}
            </Link>
          </div>
        ) : (
          <div className="ck-grid">
            {/* Order Summary Card */}
            <section className="ck-card">
              <p className="ck-kicker">{isAr ? "ملخص الطلب" : "Order Summary"}</p>
              <h1 className="ck-title">{session.productTitle}</h1>

              <div className="ck-divider" />

              {session.orderId ? (
                <div className="ck-row">
                  <span className="ck-muted">{isAr ? "رقم المرجع" : "Order Ref"}</span>
                  <span className="ck-mono">{session.orderId}</span>
                </div>
              ) : null}
              <div className="ck-row">
                <span className="ck-muted">{isAr ? "الاسم" : "Customer"}</span>
                <span>{session.fullName}</span>
              </div>
              <div className="ck-row">
                <span className="ck-muted">{isAr ? "البريد الإلكتروني" : "Email"}</span>
                <span className="ck-mono">{session.email}</span>
              </div>

              <div className="ck-divider" />

              <div className="ck-row">
                <span className="ck-muted">{isAr ? "السعر الأساسي" : "Base Price"}</span>
                <span>${Number(session.baseUsd || session.netUsd).toFixed(2)} USD</span>
              </div>
              {session.appliedPromoCode ? (
                <div className="ck-row ck-discount">
                  <span>
                    {isAr ? `كود الخصم (${session.appliedPromoCode})` : `Promo (${session.appliedPromoCode})`}
                  </span>
                  <span>-${Number(session.discountUsd || 0).toFixed(2)} USD</span>
                </div>
              ) : null}

              <div className="ck-total-row">
                <span>{isAr ? "الإجمالي المستحق" : "Total Due"}</span>
                <span className="ck-total-val">${Number(session.netUsd).toFixed(2)} USD</span>
              </div>

              <div className="ck-divider" />
              <div className="ck-note">
                {isAr
                  ? "تتم معالجة الدفع بشكل مشفر ومباشر داخل منصة 7Z Nexus. فور إتمام الدفع يصلك تأكيد الوصول على بريدك الإلكتروني."
                  : "Your payment is processed securely inside 7Z Nexus. Instant access details are sent to your email upon completion."}
              </div>
            </section>

            {/* Payment Method Tabs & Container */}
            <section className="ck-card">
              <div className="ck-tabs">
                <button
                  type="button"
                  onClick={() => setActiveTab("whop")}
                  className={`ck-tab ${activeTab === "whop" ? "ck-tab-active" : ""}`}
                >
                  {isAr ? "البطاقة / Apple Pay / Google Pay (Whop)" : "Card / Apple Pay / Google Pay (Whop)"}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("local")}
                  className={`ck-tab ${activeTab === "local" ? "ck-tab-active" : ""}`}
                >
                  {isAr ? "تحويل محلي (CliQ / Western Union)" : "Local Transfer (CliQ / Western Union)"}
                </button>
              </div>

              {activeTab === "whop" ? (
                whopError ? (
                  <div className="ck-error">{whopError}</div>
                ) : (
                  <div className="ck-iframe-wrap">
                    <div className="ck-whop-bar">
                      <span className="ck-shield-badge">
                        {isAr ? "🔒 بوابة دفع مشفرة — 7Z NEXUS" : "🔒 Encrypted Checkout — 7Z NEXUS"}
                      </span>
                      <span className="ck-muted">
                        {isAr ? "دعم البطاقات والمحافظ الرقمية" : "Cards & Digital Wallets"}
                      </span>
                    </div>
                    {(!iframeLoaded || !session.purchaseUrl) && (
                      <div className="ck-loading">
                        <div className="ck-spinner" />
                        <span>
                          {isAr ? "جاري تجهيز بوابة الدفع المؤمّنة..." : "Loading secure payment form..."}
                        </span>
                      </div>
                    )}
                    {session.purchaseUrl ? (
                      <iframe
                        src={session.purchaseUrl}
                        title="Whop Secure Checkout"
                        onLoad={() => setIframeLoaded(true)}
                        className="whop-iframe"
                        allow="payment *; clipboard-write *"
                      />
                    ) : null}
                  </div>
                )
              ) : (
                <div className="ck-local-box">
                  <div className="ck-info-grid">
                    <div className="ck-info-item">
                      <div>
                        <div className="ck-muted">{isAr ? "معرّف CliQ (البنك العربي)" : "CliQ Alias (Arab Bank)"}</div>
                        <strong className="ck-mono">SANZI</strong>
                      </div>
                      <button type="button" onClick={() => handleCopy("alias", "SANZI")} className="ck-copy-btn">
                        {copiedKey === "alias" ? (isAr ? "تم النسخ ✓" : "Copied ✓") : isAr ? "نسخ" : "Copy"}
                      </button>
                    </div>
                    <div className="ck-info-item">
                      <div>
                        <div className="ck-muted">{isAr ? "رقم الهاتف (CliQ و Western Union)" : "CliQ & Western Union Phone"}</div>
                        <strong className="ck-mono" dir="ltr">+962797020089</strong>
                      </div>
                      <button type="button" onClick={() => handleCopy("phone", "+962797020089")} className="ck-copy-btn">
                        {copiedKey === "phone" ? (isAr ? "تم النسخ ✓" : "Copied ✓") : isAr ? "نسخ" : "Copy"}
                      </button>
                    </div>
                    <div className="ck-info-item">
                      <div>
                        <div className="ck-muted">{isAr ? "اسم المستفيد (عمّان)" : "Beneficiary (Amman)"}</div>
                        <strong>Hasan Khaled Hasan Saleh</strong>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopy("name", "Hasan Khaled Hasan Saleh")}
                        className="ck-copy-btn"
                      >
                        {copiedKey === "name" ? (isAr ? "تم النسخ ✓" : "Copied ✓") : isAr ? "نسخ" : "Copy"}
                      </button>
                    </div>
                  </div>

                  <div>
                    <div className="ck-muted">
                      {isAr
                        ? "رفع صورة أو ملف إيصال التحويل (PNG, JPG, WEBP, PDF · حد 5MB)"
                        : "Upload transfer receipt (PNG, JPG, WEBP, PDF · Max 5MB)"}
                    </div>
                    <label htmlFor="ckReceiptInput" className="ck-file-label">
                      <span>
                        {receiptName || (isAr ? "لم يتم اختيار ملف بعد" : "No file chosen yet")}
                      </span>
                      <span className="ck-file-btn-badge">
                        {isAr ? "اختر ملف الإيصال" : "Choose Receipt File"}
                      </span>
                    </label>
                    <input
                      id="ckReceiptInput"
                      type="file"
                      accept="image/png,image/jpeg,image/webp,application/pdf"
                      onChange={handleReceiptChange}
                      className="ck-file-hidden"
                    />
                    {receiptStatus ? <p className="ck-discount">{receiptStatus}</p> : null}
                  </div>

                  {localError ? <div className="ck-error">{localError}</div> : null}

                  <button
                    type="button"
                    disabled={submittingLocal}
                    onClick={handleLocalSubmit}
                    className="ck-btn-primary"
                  >
                    {submittingLocal
                      ? isAr
                        ? "جاري تأكيد الطلب..."
                        : "Submitting..."
                      : isAr
                      ? "تأكيد التحويل وإرسال الطلب"
                      : "Confirm Transfer & Submit Order"}
                  </button>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
