/* 7Z Nexus Academy — Shared Course Landing Controller (Strict CSP, Zero Inline Handlers) */
(() => {
  "use strict";

  const root = document.documentElement;
  const body = document.body;

  const COURSE_CONFIG = {
    productId: body.dataset.productId || "ai-engineering",
    titleAr: body.dataset.titleAr || document.title,
    titleEn: body.dataset.titleEn || document.title,
    baseUsd: Number(body.dataset.priceUsd || 149),
    originalUsd: Number(body.dataset.originalUsd || 0),
  };

  let currentLang = "ar";
  let currentTheme = "dark";
  let appliedPromo = {
    code: "",
    discountPercent: 0,
    discountUsd: 0,
    discountType: "percentage",
    fixedAmountUsd: 0,
  };

  function readSavedLang() {
    try {
      const q = new URLSearchParams(window.location.search).get("lang");
      if (q === "ar" || q === "en") return q;
      const v = localStorage.getItem("z7-lang") || localStorage.getItem("7z-course-lang");
      return v === "en" || v === "ar" ? v : "ar";
    } catch {
      return "ar";
    }
  }

  function readSavedTheme() {
    try {
      const q = new URLSearchParams(window.location.search).get("theme");
      if (q === "dark" || q === "light") return q;
      const v = localStorage.getItem("z7-theme") || localStorage.getItem("7z-course-theme");
      return v === "light" || v === "dark" ? v : "dark";
    } catch {
      return "dark";
    }
  }

  function applyLang(lang) {
    currentLang = lang === "en" ? "en" : "ar";
    root.lang = currentLang;
    root.dir = currentLang === "ar" ? "rtl" : "ltr";
    document.title = currentLang === "ar" ? COURSE_CONFIG.titleAr : COURSE_CONFIG.titleEn;

    const langLabel = document.getElementById("clLangToggleLabel");
    if (langLabel) {
      langLabel.textContent = currentLang === "ar" ? "English" : "العربية";
    }

    try {
      localStorage.setItem("z7-lang", currentLang);
      localStorage.setItem("7z-course-lang", currentLang);
    } catch {}
    updatePricingSummary();
  }

  function applyTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    const isDark = currentTheme === "dark";
    root.classList.toggle("dark", isDark);
    root.setAttribute("data-theme", currentTheme);

    const themeLabel = document.getElementById("clThemeToggleLabel");
    if (themeLabel) {
      themeLabel.textContent =
        currentLang === "ar"
          ? isDark ? "الوضع النهاري" : "الوضع الليلي"
          : isDark ? "Light Mode" : "Dark Mode";
    }

    try {
      localStorage.setItem("z7-theme", currentTheme);
      localStorage.setItem("7z-course-theme", currentTheme);
    } catch {}
  }

  function computePricing() {
    const baseUsd = COURSE_CONFIG.baseUsd;
    const discUsd =
      baseUsd > 0
        ? appliedPromo.discountType === "fixed" && appliedPromo.fixedAmountUsd > 0
          ? Math.round(Math.min(baseUsd, appliedPromo.fixedAmountUsd) * 100) / 100
          : appliedPromo.discountPercent > 0
          ? Math.round(((baseUsd * appliedPromo.discountPercent) / 100) * 100) / 100
          : 0
        : 0;
    const netUsd = Math.max(0, Math.round((baseUsd - discUsd) * 100) / 100);
    appliedPromo.discountUsd = discUsd;
    return { baseUsd, discUsd, netUsd };
  }

  function updatePricingSummary() {
    const { baseUsd, discUsd, netUsd } = computePricing();
    const baseEl = document.getElementById("clSummaryBase");
    const discRow = document.getElementById("clSummaryDiscountRow");
    const discEl = document.getElementById("clSummaryDiscount");
    const netEl = document.getElementById("clSummaryNet");
    const stickyPrice = document.getElementById("clStickyPrice");

    if (baseEl) baseEl.textContent = `$${baseUsd}`;
    if (discRow) discRow.hidden = discUsd <= 0;
    if (discEl) discEl.textContent = `-$${discUsd}`;
    if (netEl) netEl.textContent = `$${netUsd}`;
    if (stickyPrice) stickyPrice.textContent = `$${netUsd}`;
  }

  async function handlePromoApply() {
    const input = document.getElementById("clPromoInput");
    const btn = document.getElementById("clPromoApplyBtn");
    const feedback = document.getElementById("clPromoFeedback");
    const code = String(input?.value || "").trim().toUpperCase();
    if (!code) return;

    if (btn) btn.disabled = true;
    try {
      const res = await fetch(
        `/api/academy/validate-coupon?code=${encodeURIComponent(code)}&course=${encodeURIComponent(COURSE_CONFIG.productId)}`
      );
      const data = await res.json();
      if (data && data.valid) {
        appliedPromo = {
          code: data.code || code,
          discountPercent: Number(data.discountPercent || 0),
          discountUsd: Number(data.discountUsd || 0),
          discountType: data.discountType || "percentage",
          fixedAmountUsd: Number(data.discountUsd || 0),
        };
        if (feedback) {
          feedback.hidden = false;
          feedback.className = "cl-promo-feedback cl-promo-feedback--ok";
          const isFixed = data.discountType === "fixed";
          feedback.textContent =
            currentLang === "ar"
              ? isFixed
                ? `تم تفعيل الكود (${appliedPromo.code}) بخصم $${data.discountUsd}`
                : `تم تفعيل الكود (${appliedPromo.code}) بخصم ${appliedPromo.discountPercent}%`
              : isFixed
              ? `Code (${appliedPromo.code}) applied: $${data.discountUsd} OFF`
              : `Code (${appliedPromo.code}) applied: ${appliedPromo.discountPercent}% OFF`;
        }
      } else {
        appliedPromo = { code: "", discountPercent: 0, discountUsd: 0, discountType: "percentage", fixedAmountUsd: 0 };
        if (feedback) {
          feedback.hidden = false;
          feedback.className = "cl-promo-feedback cl-promo-feedback--err";
          feedback.textContent =
            data?.message ||
            (currentLang === "ar" ? "كود الخصم غير صالح أو منتهي الصلاحية" : "Invalid or expired promo code");
        }
      }
    } catch {
      if (feedback) {
        feedback.hidden = false;
        feedback.className = "cl-promo-feedback cl-promo-feedback--err";
        feedback.textContent =
          currentLang === "ar" ? "تعذر التحقق من الكود حالياً، حاول مرة أخرى" : "Unable to verify promo code right now";
      }
    } finally {
      if (btn) btn.disabled = false;
      updatePricingSummary();
    }
  }

  function handleEnrollSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const fullName = String(form.elements.fullName?.value || "").trim();
    const email = String(form.elements.email?.value || "").trim();
    const phone = String(form.elements.whatsapp?.value || "").trim();
    const country = String(form.elements.city?.value || "").trim();

    if (!fullName || !email || !phone || !country) return;

    const { baseUsd, discUsd, netUsd } = computePricing();
    const productTitle = currentLang === "ar" ? COURSE_CONFIG.titleAr : COURSE_CONFIG.titleEn;

    try {
      sessionStorage.setItem(
        "7z_checkout_session",
        JSON.stringify({
          productId: COURSE_CONFIG.productId,
          productTitle,
          fullName,
          email,
          phone,
          country,
          baseUsd,
          discountUsd: discUsd,
          netUsd,
          appliedPromoCode: appliedPromo.code || "",
          lang: currentLang,
          theme: currentTheme,
        })
      );
    } catch {}

    window.location.href = `/checkout?product=${encodeURIComponent(COURSE_CONFIG.productId)}&lang=${currentLang}&theme=${currentTheme}`;
  }

  function initTabs() {
    document.querySelectorAll("[data-cl-tabgroup]").forEach((group) => {
      const buttons = group.querySelectorAll("[data-cl-tab]");
      const panels = group.querySelectorAll("[data-cl-panel]");
      buttons.forEach((btn) => {
        btn.addEventListener("click", () => {
          const target = btn.getAttribute("data-cl-tab");
          buttons.forEach((b) => b.classList.toggle("is-active", b === btn));
          panels.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-cl-panel") === target));
        });
      });
    });
  }

  function initFaq() {
    document.querySelectorAll(".cl-faq-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const item = btn.closest(".cl-faq-item");
        if (item) item.classList.toggle("is-open");
      });
    });
  }

  function initScrollRevealAndSticky() {
    const reveals = document.querySelectorAll(".reveal-on-scroll");
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );
      reveals.forEach((el) => io.observe(el));
    } else {
      reveals.forEach((el) => el.classList.add("is-visible"));
    }

    const sticky = document.getElementById("clStickyBar");
    if (sticky) {
      const onScroll = () => {
        sticky.classList.toggle("is-visible", window.scrollY > 420);
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll();
    }
  }

  function initInteractiveWidgets() {
    // 1. Before/After Comparison Slider (AI for Engineers)
    const baRange = document.getElementById("clBaRange");
    const baBefore = document.getElementById("clBaBefore");
    if (baRange && baBefore) {
      const syncBa = () => {
        baBefore.style.width = `${baRange.value}%`;
      };
      baRange.addEventListener("input", syncBa);
      syncBa();
    }

    // 2. Engineering Time & Profit Calculator
    const engProjects = document.getElementById("clEngProjects");
    const engHourly = document.getElementById("clEngHourly");
    if (engProjects && engHourly) {
      const updateEngCalc = () => {
        const projects = Number(engProjects.value);
        const rate = Number(engHourly.value);
        const hoursSaved = projects * 18;
        const extraProfit = hoursSaved * rate;
        const pVal = document.getElementById("clEngProjectsVal");
        const hVal = document.getElementById("clEngHourlyVal");
        const outHours = document.getElementById("clEngHoursSaved");
        const outProfit = document.getElementById("clEngProfitGain");
        if (pVal) pVal.textContent = String(projects);
        if (hVal) hVal.textContent = `$${rate}`;
        if (outHours) outHours.textContent = `${hoursSaved}h`;
        if (outProfit) outProfit.textContent = `$${extraProfit.toLocaleString()}`;
      };
      engProjects.addEventListener("input", updateEngCalc);
      engHourly.addEventListener("input", updateEngCalc);
      updateEngCalc();
    }

    // 3. Creator Revenue & Growth Simulator (Content Creation)
    const reelsInput = document.getElementById("clReelsPerWeek");
    const audienceInput = document.getElementById("clAudienceK");
    const tierInput = document.getElementById("clConvTier");
    if (reelsInput && audienceInput && tierInput) {
      const updateCreatorSim = () => {
        const reels = Number(reelsInput.value);
        const audienceK = Number(audienceInput.value);
        const tier = Number(tierInput.value);
        const estViews = Math.round(reels * 4 * (audienceK * 120 + 1800));
        const monthlyRev = Math.round((estViews / 1000) * (12 * tier) + tier * 650);
        const rVal = document.getElementById("clReelsVal");
        const aVal = document.getElementById("clAudienceVal");
        const tVal = document.getElementById("clTierVal");
        const outViews = document.getElementById("clCreatorViews");
        const outRev = document.getElementById("clCreatorRevenue");
        if (rVal) rVal.textContent = String(reels);
        if (aVal) aVal.textContent = `${audienceK}K`;
        if (tVal) tVal.textContent = `Tier ${tier}`;
        if (outViews) outViews.textContent = `${(estViews / 1000).toFixed(0)}K`;
        if (outRev) outRev.textContent = `$${monthlyRev.toLocaleString()}`;
      };
      reelsInput.addEventListener("input", updateCreatorSim);
      audienceInput.addEventListener("input", updateCreatorSim);
      tierInput.addEventListener("input", updateCreatorSim);
      updateCreatorSim();
    }
  }

  // Boot
  applyLang(readSavedLang());
  applyTheme(readSavedTheme());

  document.getElementById("clLangToggle")?.addEventListener("click", () => {
    applyLang(currentLang === "ar" ? "en" : "ar");
    applyTheme(currentTheme);
  });

  document.getElementById("clThemeToggle")?.addEventListener("click", () => {
    applyTheme(currentTheme === "dark" ? "light" : "dark");
  });

  document.getElementById("clPromoApplyBtn")?.addEventListener("click", handlePromoApply);
  document.getElementById("clEnrollForm")?.addEventListener("submit", handleEnrollSubmit);

  initTabs();
  initFaq();
  initScrollRevealAndSticky();
  initInteractiveWidgets();
})();
