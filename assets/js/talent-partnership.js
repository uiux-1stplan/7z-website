(() => {
  "use strict";

  // --- Translation Dictionary ---
  const TRANSLATIONS = {
    en: {
      meta_title: "7Z Magic | Official Talent & Creator Partnership Program",
      meta_desc: "Monetize elite AI cinema masterclasses and digital systems. Earn 20% to 25% net commissions, exclusive 15% VIP audience discounts, and full complimentary access.",
      
      // Header
      brand_sub: "TALENT & CREATOR PROGRAM",
      nav_overview: "Overview",
      nav_pillars: "3 Pillars",
      nav_earnings: "Earnings",
      nav_faq: "FAQ",
      nav_apply: "Apply Now",
      nav_cta: "Apply for Partnership",
      
      // Hero
      hero_badge: "Official 7Z Magic Partnership Program · 2026 Cohort",
      hero_title_1: "Monetize Elite AI Cinema &",
      hero_title_2: "High-Ticket Digital Products.",
      hero_subtitle: "Official Talent & Creator Partnership Program",
      hero_desc: "Partner directly with 7Z Magic Studio to bring high-converting AI cinema courses and digital systems to your audience. Unlock industry-leading 20% to 25% net commissions, personalized VIP discounts, and dedicated production support.",
      btn_apply: "Apply for Partnership",
      btn_download_deck: "Download Partnership Deck (PDF)",
      
      // Stats Bar
      stat_1_val: "20% - 25%",
      stat_1_lbl: "Net Commission Rate",
      stat_2_val: "15% VIP",
      stat_2_lbl: "Audience Discount Code",
      stat_3_val: "90 Days",
      stat_3_lbl: "Cookie Attribution Window",
      stat_4_val: "24-48 Hours",
      stat_4_lbl: "Fast-Track Onboarding",

      // Pillars Section
      pillars_badge: "Partnership Framework",
      pillars_title: "The 3 Pillars of 7Z Creator Partnership",
      pillars_desc: "Engineered for maximum creator revenue, audience trust, and zero operational friction.",
      
      // Pillar 1
      p1_badge: "Revenue Engine",
      p1_rate: "20% NET",
      p1_rate_sub: "Upgraded to 25% after 250 sales",
      p1_title: "High-Ticket Net Commission",
      p1_desc: "Earn substantial payouts on every purchase generated via your custom tracking link or exclusive discount code.",
      p1_item_1: "Immediate 20% net commission on all masterclasses & bundles",
      p1_item_2: "Automatic tier upgrade to 25% once exceeding 250 course sales",
      p1_item_3: "High Average Order Value ($149 – $299 list prices)",
      p1_item_4: "Flexible payouts via Bank Wire, Wise, PayPal, or CliQ",

      // Pillar 2
      p2_badge: "Audience Incentive",
      p2_rate: "15% OFF",
      p2_rate_sub: "Custom Personalized Code",
      p2_title: "Exclusive VIP Audience Code",
      p2_desc: "Provide your community with a genuine luxury discount branded with your name, increasing checkout conversions by over 3x.",
      p2_item_1: "Custom vanity code (e.g. VIP-YOURNAME or 7Z-CREATOR)",
      p2_item_2: "Valid across all AI filmmaking masterclasses & prompt vaults",
      p2_item_3: "Co-branded checkout experience available for high-reach creators",
      p2_item_4: "Instant conversion incentive eliminating price resistance",

      // Pillar 3
      p3_badge: "Turnkey Assets",
      p3_rate: "100% VIP",
      p3_rate_sub: "Free Access + 4K Media Kit",
      p3_title: "Complimentary Access & Assets",
      p3_desc: "Experience the curriculum firsthand with full VIP credentials, plus a complete arsenal of cinematic promo assets ready to publish.",
      p3_item_1: "Free lifetime access to all 7Z Magic courses & tools",
      p3_item_2: "Cinematic 4K reels, B-roll, and hooks produced by our studio",
      p3_item_3: "Proven talking points and high-converting script angles",
      p3_item_4: "Direct 1-on-1 line with our creative directors & producers",

      // Earnings Calculator Section
      calc_badge: "Transparent Projections",
      calc_title: "Projected Partner Earnings Breakdown",
      calc_desc: "Calculate your estimated net commission based on projected audience course sales.",
      calc_preset_50: "50 Sales (Emerging)",
      calc_preset_150: "150 Sales (Established)",
      calc_preset_500: "500 Sales (Elite 25%)",
      calc_slider_lbl: "Projected Sales Volume:",
      calc_sales_unit: "Course Sales",
      calc_metric_earnings: "Your Net Commission",
      calc_metric_volume: "Total Gross Sales",
      calc_metric_rate: "Commission Tier",
      
      tier_1_title: "Tier 1 · Emerging Partner (20%)",
      tier_1_desc: "Free VIP course access, personalized 15% VIP discount code, standard 4K media kit, and dedicated WhatsApp support.",
      tier_2_title: "Tier 2 · Established Creator (20%)",
      tier_2_desc: "All Tier 1 perks + Custom co-branded landing page, bi-weekly payouts, prioritized student onboarding, and custom clip edits.",
      tier_3_title: "Tier 3 · Elite Icon (Upgraded to 25% Boosted)",
      tier_3_desc: "Upgraded 25% commission rate, dedicated partner executive, co-branded masterclass opportunity, and invitation to studio filming sessions.",

      // Application Form
      form_badge: "Fast-Track Onboarding",
      form_title: "Apply for 7Z Talent Partnership",
      form_desc: "Submit your details below. Our executive partnerships team reviews and responds to all applications within 24 to 48 hours.",
      
      role_legend: "Your Capacity / Role",
      role_creator: "Creator / Influencer",
      role_creator_sub: "Content creator, filmmaker, artist, educator",
      role_manager: "Talent Manager / Agency",
      role_manager_sub: "Representing talent or managing creator rosters",

      lbl_fullname: "Full Name / Talent Name",
      ph_fullname: "e.g. Alex Vance or Rayan Studio",
      lbl_email: "Business Email",
      ph_email: "you@example.com",
      lbl_whatsapp: "WhatsApp Phone (with Country Code)",
      ph_whatsapp: "+1 555 123 4567 or +962 79 000 0000",
      lbl_social: "Primary Social Handle or Channel URL",
      ph_social: "@username or https://youtube.com/@...",
      lbl_promo: "Proposed 15% VIP Promo Code",
      ph_promo: "e.g. VIP-ALEX or 7Z-RAYAN",
      promo_helper: "Must be 3-16 alphanumeric characters. Your followers will enter this at checkout for 15% off.",
      lbl_notes: "Audience Reach, Niche & Additional Notes (Optional)",
      ph_notes: "Tell us about your audience demographics, follower count, favorite creative tools, or partnership goals...",
      btn_submit: "Submit Partnership Application",
      btn_submitting: "Submitting Application...",

      // Modal Confirmation
      modal_title: "Application Received Successfully",
      modal_desc: "Thank you for applying to the 7Z Magic Talent & Creator Partnership Program. Our executive team has received your dossier and will reach out via WhatsApp and Email within 24–48 hours.",
      modal_ref_lbl: "Application Reference:",
      modal_code_lbl: "Requested VIP Code:",
      modal_status_lbl: "Current Status: Fast-Track Review",
      modal_btn_close: "Close & Return to Page",

      // FAQ
      faq_badge: "Transparency & Details",
      faq_title: "Frequently Asked Questions",
      faq_desc: "Everything you need to know about payouts, attribution, and program terms.",
      faq_q1: "How and when are partner commissions paid?",
      faq_a1: "Commissions are tracked in real-time. Payments are disbursed on a bi-weekly or monthly schedule via your preferred method: International Bank Wire, Wise, PayPal, Western Union, or CliQ for partners in Jordan and the MENA region.",
      faq_q2: "How does the 15% VIP audience discount code work?",
      faq_a2: "Your personalized promo code applies an immediate 15% discount across all 7Z Magic masterclasses, AI bundles, and digital prompt vaults. Whenever an attendee checks out using your code or referral link, the sale is permanently credited to your partner account.",
      faq_q3: "How long does the tracking cookie last?",
      faq_a3: "Our attribution cookie lasts for a full 90 days. If someone clicks your link or learns about 7Z Magic through your content, and completes their purchase anytime within 90 days, you earn your full 20% to 25% net commission.",
      faq_q4: "What is included in the complimentary 4K media kit?",
      faq_a4: "You receive high-bitrate 4K trailers, cinematic video reels, motion hooks, project demonstration footage, high-converting copy angles, and thumbnail templates created by the 7Z Magic production studio.",
      faq_q5: "Is there any exclusivity required?",
      faq_a5: "No. You retain 100% independence and creative control over your channels and brand. You can collaborate with other programs and integrate 7Z Magic whenever it provides the highest value to your audience.",

      // Footer
      footer_copy: "Official 7Z Magic Talent & Creator Partnership Program. All rights reserved © 2026.",
      footer_home: "Main Studio Home",
      footer_marketplace: "Academy & Marketplace",
      footer_contact: "Direct Inquiries"
    },
    ar: {
      meta_title: "7Z Magic | برنامج شراكة المشاهير وصنّاع المحتوى الرسمي",
      meta_desc: "حقّق أرباحاً استثنائية من دورات السينما بالذكاء الاصطناعي والمنتجات الرقمية. عمولة صافية 20% إلى 25%، كود خصم حصري 15% لجمهورك، ووصول مجاني كامل.",

      // Header
      brand_sub: "برنامج الشراكة للمشاهير والمؤثرين",
      nav_overview: "نظرة عامة",
      nav_pillars: "ركائز الشراكة",
      nav_earnings: "الأرباح",
      nav_faq: "الأسئلة الشائعة",
      nav_apply: "التقديم",
      nav_cta: "التقديم للشراكة الآن",

      // Hero
      hero_badge: "البرنامج الرسمي لشراكة المشاهير والمؤثرين · دفعة 2026",
      hero_title_1: "حوّل تأثيرك إلى أرباح استثنائية مع",
      hero_title_2: "دورات السينما بالذكاء الاصطناعي.",
      hero_subtitle: "برنامج شراكة المشاهير وصنّاع المحتوى الرسمي",
      hero_desc: "كن شريكاً استراتيجياً لـ 7Z Magic ووفّر لجمهورك دورات ماستر كلاس سينمائية وهندسية فريدة بالذكاء الاصطناعي، ومنتجات رقمية عالية التحويل. احصل على أعلى نسب عمولة صافية في المنطقة تبدأ من 20% وتصل إلى 25%، مع كود خصم حصري لجمهورك ودعم تسويقي وإنتاجي كامل.",
      btn_apply: "التقديم للشراكة الآن",
      btn_download_deck: "تحميل ملف العرض الرسمي (PDF)",

      // Stats Bar
      stat_1_val: "20% - 25%",
      stat_1_lbl: "نسبة العمولة الصافية",
      stat_2_val: "15% VIP",
      stat_2_lbl: "كود خصم حصري لجمهورك",
      stat_3_val: "90 يوماً",
      stat_3_lbl: "نافذة تتبع المبيعات والعمولات",
      stat_4_val: "24-48 ساعة",
      stat_4_lbl: "اعتماد وتفعيل سريع للحساب",

      // Pillars Section
      pillars_badge: "مزايا البرنامج بالأرقام",
      pillars_title: "الركائز الـ 3 لشراكة 7Z Magic",
      pillars_desc: "مصممة لتحقيق أقصى عائد مالي للمؤثر ومدير الأعمال، مع تعزيز ثقة الجمهور وتوفير تجربة خالية من التعقيد.",

      // Pillar 1
      p1_badge: "محرك الأرباح الأساسي",
      p1_rate: "20% صافي",
      p1_rate_sub: "ترقية إلى 25% بعد 250 عملية بيع",
      p1_title: "عمولة صافية عالية القيمة",
      p1_desc: "احصل على عوائد مباشرة ومربحة عن كل عملية شراء تتم عبر رابط التتبع الخاص بك أو كود الخصم الحصري.",
      p1_item_1: "عمولة صافية فورية 20% على جميع الدورات والحقائب الرقمية",
      p1_item_2: "ترقية تلقائية لنسبة العمولة إلى 25% فور تجاوز 250 مبيعة",
      p1_item_3: "متوسط قيمة طلب مرتفع ($149 – $299 لكل دورة أو باقة)",
      p1_item_4: "تحويلات مرنة وسريعة عبر الحساب البنكي، Wise، PayPal، أو CliQ",

      // Pillar 2
      p2_badge: "حافز التحويل الفوري",
      p2_rate: "خصم 15%",
      p2_rate_sub: "كود VIP مخصص باسمك",
      p2_title: "كود خصم حصري لجمهورك",
      p2_desc: "امنح متابعيك قيمة حقيقية وفورية بكود خصم يحمل اسمك الشخصي، مما يرفع معدل إتمام الشراء لأكثر من 3 أضعاف.",
      p2_item_1: "كود شخصي باسمك أو علامتك (مثال: VIP-NAME أو 7Z-TALENT)",
      p2_item_2: "صالح لكافة دورات صناعة الأفلام بالذكاء الاصطناعي وبنوك البرومبت",
      p2_item_3: "إمكانية تخصيص صفحة دفع مشتركة لكبار المؤثرين وصناع المحتوى",
      p2_item_4: "إشعار فوري وتتبع لحظي لكل عملية شراء تتم باستخدام كودك",

      // Pillar 3
      p3_badge: "حقيبة إنتاج متكاملة",
      p3_rate: "100% مجاناً",
      p3_rate_sub: "وصول VIP كامل + حقيبة 4K",
      p3_title: "وصول مجاني شامل + مواد بصرية",
      p3_desc: "جرّب المحتوى التعليمي بنفسك بفضل تفعيل عضويتك المجانية، مع تزويدك بمواد فيديو سينمائية جاهزة للنشر الفوري.",
      p3_item_1: "تفعيل مجاني كامل مدى الحياة لكافة دورات ومنتجات 7Z Magic",
      p3_item_2: "مقاطع فيديو ريلز 4K سينمائية ولقطات B-roll جاهزة للنشر",
      p3_item_3: "نصوص وسيناريوهات إبداعية مجرّبة تضمن أعلى نسب تفاعل وتحويل",
      p3_item_4: "قناة تواصل مباشرة 1-on-1 مع المدراء الإبداعيين وفريق الإنتاج",

      // Earnings Calculator Section
      calc_badge: "حاسبة الأرباح التقديرية",
      calc_title: "جدول وحاسبة عوائد الشريك المتوقعة",
      calc_desc: "استعرض صافي أرباحك التقديرية بناءً على عدد المبيعات المتوقعة من جمهورك ومتابعيك.",
      calc_preset_50: "50 مبيعة (شريك ناشئ)",
      calc_preset_150: "150 مبيعة (شريك متميز)",
      calc_preset_500: "500 مبيعة (شريك النخبة 25%)",
      calc_slider_lbl: "حجم المبيعات التقديري:",
      calc_sales_unit: "مبيعة مسجلة",
      calc_metric_earnings: "صافي أرباح الشريك",
      calc_metric_volume: "إجمالي حجم المبيعات",
      calc_metric_rate: "نسبة العمولة",

      tier_1_title: "المستوى 1 · شريك صاعد (عمولة 20%)",
      tier_1_desc: "وصول VIP مجاني للدورات، كود خصم 15% لجمهورك، حقيبة محتوى 4K سينمائية، ودعم فني مخصص عبر الواتساب.",
      tier_2_title: "المستوى 2 · شريك متميز (عمولة 20%)",
      tier_2_desc: "كافة مزايا المستوى 1 + صفحة هبوط مخصصة باسمك، تحويلات أرباح نصف شهرية، ومونتاج مخصص لمقاطعك الإعلانية.",
      tier_3_title: "المستوى 3 · نخبة الشركاء (ترقية فورية إلى 25%)",
      tier_3_desc: "ترقية العمولة إلى 25%، مدير حساب تنفيذي مخصص، إنتاج ماستر كلاس مشترك، ودعوة لحضور جلسات التصوير في الاستوديو.",

      // Application Form
      form_badge: "التقديم السريع",
      form_title: "نموذج التقديم لشراكة المشاهير وصناع المحتوى",
      form_desc: "املأ بياناتك أدناه للتسجيل في البرنامج. يراجع فريق العلاقات والشركاء كافة الطلبات ويتواصل معكم خلال 24 إلى 48 ساعة.",

      role_legend: "الصفة أو الدور المهني",
      role_creator: "مؤثر / صانع محتوى",
      role_creator_sub: "صانع محتوى، فنان، مخرج، مدرب تقني",
      role_manager: "مدير أعمال / وكالة مشاهير",
      role_manager_sub: "تمثيل وإدارة المشاهير والوكالات الإعلانية",

      lbl_fullname: "الاسم الكامل / اسم المبدع أو المشهور",
      ph_fullname: "مثال: حسان ريان أو استوديو الإبداع",
      lbl_email: "البريد الإلكتروني للعمل",
      ph_email: "you@example.com",
      lbl_whatsapp: "رقم الواتساب (مع رمز الدولة)",
      ph_whatsapp: "+962 79 000 0000 أو +966 50 000 0000",
      lbl_social: "رابط الحساب أو القناة الرئيسية",
      ph_social: "username@ أو رابط قناتك على يوتيوب/انستغرام",
      lbl_promo: "كود الخصم الحصري المقترح بنسبة 15%",
      ph_promo: "مثال: VIP-RAYAN أو 7Z-CREATOR",
      promo_helper: "بين 3 و 16 حرفاً أو رقماً إنجليزياً. هذا الكود الذي سيستخدمه جمهورك للحصول على خصم 15%.",
      lbl_notes: "حجم الجمهور، التخصص، أو ملاحظات إضافية (اختياري)",
      ph_notes: "أخبرنا عن اهتمامات جمهورك، عدد المتابعين، أو رؤيتك لحملات المحتوى المشتركة...",
      btn_submit: "إرسال طلب الشراكة الرسمي",
      btn_submitting: "جارٍ إرسال الطلب...",

      // Modal Confirmation
      modal_title: "تم استلام طلب الشراكة بنجاح",
      modal_desc: "شكراً لتقديمك للانضمام إلى برنامج شراكة المشاهير وصنّاع المحتوى في 7Z Magic. تم تسجيل ملفك بنجاح وسيتواصل معك فريق الإدارة التنفيذية عبر الواتساب والبريد الإلكتروني خلال 24–48 ساعة.",
      modal_ref_lbl: "رقم مرجع الطلب:",
      modal_code_lbl: "كود الخصم المقترح:",
      modal_status_lbl: "الحالة: مراجعة سريعة معتمدة",
      modal_btn_close: "إغلاق والعودة للصفحة",

      // FAQ
      faq_badge: "الشفافية والتفاصيل",
      faq_title: "الأسئلة الأكثر شيوعاً",
      faq_desc: "كل ما تحتاج معرفته حول آليات الدفع، التتبع، وشروط برنامج الشراكة.",
      faq_q1: "كيف ومتى يتم دفع عمولات الشريك؟",
      faq_a1: "يتم تتبع كافة المبيعات بشكل لحظي ودقيق. تُحوّل الأرباح بشكل نصف شهري أو شهري عبر الوسيلة الأنسب لك: تحويل بنكي دولي، Wise، PayPal، Western Union، أو CliQ للشركاء في الأردن والمنطقة.",
      faq_q2: "كيف يعمل كود الخصم الحصري 15% لجمهوري؟",
      faq_a2: "يمنح كودك الخاص خصماً فورياً 15% على جميع دورات 7Z Magic ومنتجاتها. وبمجرد إدخال المتابع للكود عند إتمام الشراء، تُحتسب المبيعة لحسابك فوراً ويصلك إشعار بالعمولة.",
      faq_q3: "كم تدوم مدة صلاحية كوكيز التتبع (Attribution Window)؟",
      faq_a3: "تستمر نافذة التتبع لمدة 90 يوماً كاملة. إذا ضغط أي متابع على رابطك وقام بالشراء في أي وقت خلال 3 أشهر، تُحتسب لك العمولة كاملة بنسبة 20% أو 25%.",
      faq_q4: "ما الذي تتضمنه حقيبة المحتوى السينمائية 4K المجانية؟",
      faq_a4: "نوفّر لك مقاطع فيديو إعلانية بدقة 4K عالية الجودة، لقطات B-roll سينمائية، عينات من مخرجات الذكاء الاصطناعي، ونماذج نصوص مقترحة تساعدك على نشر محتوى جذاب دون بذل مجهود إنتاجي إضافي.",
      faq_q5: "هل هناك أي شرط للحصرية؟",
      faq_a5: "إطلاقاً. تحتفظ بكامل حريتك واستقلاليتك في صناعة المحتوى والتعاون مع برامج ومنصات أخرى، ويمكنك تسويق دورات 7Z Magic بالطريقة التي تلائم أسلوبك وجمهورك.",

      // Footer
      footer_copy: "برنامج شراكة المشاهير وصنّاع المحتوى الرسمي · 7Z Magic Studio. جميع الحقوق محفوظة © 2026.",
      footer_home: "الصفحة الرئيسية للاستوديو",
      footer_marketplace: "الأكاديمية والمتجر الرقمي",
      footer_contact: "التواصل المباشر"
    }
  };

  // --- Core State ---
  let currentLang = "en";
  let currentTheme = "dark";

  // --- Calculator Calculation Constants ---
  // Average Order List Price = $199 USD. With 15% VIP discount applied, net paid = $169.15.
  const AVG_COURSE_PRICE = 199;
  const DISCOUNT_PERCENT = 0.15;
  const NET_SALE_PRICE = AVG_COURSE_PRICE * (1 - DISCOUNT_PERCENT); // $169.15

  function calculateEarnings(salesCount) {
    salesCount = Math.max(1, Math.min(1000, Number(salesCount) || 1));
    const grossVolume = Math.round(salesCount * NET_SALE_PRICE);
    const isElite = salesCount > 250;
    const rate = isElite ? 0.25 : 0.20;
    const netCommission = Math.round(grossVolume * rate);

    let tierKey = "tier_1";
    if (salesCount > 250) {
      tierKey = "tier_3";
    } else if (salesCount >= 100) {
      tierKey = "tier_2";
    }

    return {
      salesCount,
      grossVolume,
      ratePercent: isElite ? "25%" : "20%",
      netCommission,
      tierKey
    };
  }

  // --- Apply Translations to DOM ---
  function updateI18n(lang) {
    currentLang = lang;
    const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;

    // Document Meta
    document.title = dict.meta_title || document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", dict.meta_desc || "");

    // Text Elements
    document.querySelectorAll("[data-i18n]").forEach(el => {
      const key = el.getAttribute("data-i18n");
      if (dict[key]) {
        el.textContent = dict[key];
      }
    });

    // Input Placeholders
    document.querySelectorAll("[data-i18n-ph]").forEach(el => {
      const key = el.getAttribute("data-i18n-ph");
      if (dict[key]) {
        el.setAttribute("placeholder", dict[key]);
      }
    });

    // Update Language Toggle Buttons State
    const btnEn = document.getElementById("btnLangEn");
    const btnAr = document.getElementById("btnLangAr");
    if (btnEn && btnAr) {
      btnEn.classList.toggle("active", lang === "en");
      btnAr.classList.toggle("active", lang === "ar");
    }

    // Refresh Calculator View
    updateCalculatorDisplay();
  }

  function setLanguage(lang) {
    currentLang = lang === "ar" ? "ar" : "en";
    document.documentElement.lang = currentLang;
    document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";

    try {
      localStorage.setItem("z7-partnership-lang", currentLang);
      localStorage.setItem("z7-lang", currentLang);
    } catch (_) {}

    updateI18n(currentLang);
  }

  // --- Theme Management ---
  function setTheme(theme) {
    currentTheme = theme === "light" ? "light" : "dark";
    document.documentElement.dataset.theme = currentTheme;
    document.documentElement.classList.toggle("dark", currentTheme === "dark");

    const sunIcon = document.getElementById("sunIcon");
    const moonIcon = document.getElementById("moonIcon");
    if (sunIcon && moonIcon) {
      if (currentTheme === "dark") {
        sunIcon.classList.add("hidden");
        moonIcon.classList.remove("hidden");
      } else {
        sunIcon.classList.remove("hidden");
        moonIcon.classList.add("hidden");
      }
    }

    try {
      localStorage.setItem("z7-theme", currentTheme);
      localStorage.setItem("7z-course-theme", currentTheme);
    } catch (_) {}
  }

  function toggleTheme() {
    const nextTheme = document.documentElement.classList.contains("dark") ? "light" : "dark";
    setTheme(nextTheme);
  }

  // --- Calculator Logic & Events ---
  function updateCalculatorDisplay() {
    const slider = document.getElementById("salesSlider");
    if (!slider) return;

    const count = Number(slider.value) || 50;
    const data = calculateEarnings(count);
    const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;

    const counterEl = document.getElementById("calcSalesCounter");
    const earningsEl = document.getElementById("calcEarningsVal");
    const volumeEl = document.getElementById("calcVolumeVal");
    const rateEl = document.getElementById("calcRateVal");
    const tierTitleEl = document.getElementById("calcTierTitle");
    const tierDescEl = document.getElementById("calcTierDesc");

    if (counterEl) {
      counterEl.textContent = `${data.salesCount} ${dict.calc_sales_unit || "Sales"}`;
    }
    if (earningsEl) {
      earningsEl.textContent = `$${data.netCommission.toLocaleString("en-US")} USD`;
    }
    if (volumeEl) {
      volumeEl.textContent = `$${data.grossVolume.toLocaleString("en-US")} USD`;
    }
    if (rateEl) {
      rateEl.textContent = data.ratePercent;
    }
    if (tierTitleEl) {
      tierTitleEl.textContent = dict[`${data.tierKey}_title`] || "";
    }
    if (tierDescEl) {
      tierDescEl.textContent = dict[`${data.tierKey}_desc`] || "";
    }

    // Highlight Preset Buttons
    document.querySelectorAll("[data-calc-preset]").forEach(btn => {
      const presetVal = Number(btn.getAttribute("data-calc-preset"));
      btn.classList.toggle("active", presetVal === count);
    });
  }

  // --- Mobile Drawer Toggle ---
  function initMobileMenu() {
    const toggleBtn = document.getElementById("mobileMenuToggle");
    const drawer = document.getElementById("mobileNavDrawer");
    if (!toggleBtn || !drawer) return;

    toggleBtn.addEventListener("click", () => {
      const isExpanded = toggleBtn.getAttribute("aria-expanded") === "true";
      toggleBtn.setAttribute("aria-expanded", String(!isExpanded));
      drawer.classList.toggle("hidden", isExpanded);
    });

    drawer.querySelectorAll("a").forEach(link => {
      link.addEventListener("click", () => {
        drawer.classList.add("hidden");
        toggleBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  // --- FAQ Accordion ---
  function initFaq() {
    document.querySelectorAll(".tp-faq-item").forEach(item => {
      const btn = item.querySelector(".tp-faq-question");
      if (!btn) return;
      btn.addEventListener("click", () => {
        const isActive = item.classList.contains("active");
        // Close siblings
        document.querySelectorAll(".tp-faq-item").forEach(other => {
          if (other !== item) other.classList.remove("active");
        });
        item.classList.toggle("active", !isActive);
      });
    });
  }

  // --- Application Form Submission ---
  function initApplicationForm() {
    const form = document.getElementById("talentApplicationForm");
    if (!form) return;

    // Role selection cards
    const roleCards = form.querySelectorAll(".tp-role-card");
    roleCards.forEach(card => {
      card.addEventListener("click", () => {
        roleCards.forEach(c => c.classList.remove("active"));
        card.classList.add("active");
        const radio = card.querySelector('input[type="radio"]');
        if (radio) radio.checked = true;
      });
    });

    // Auto-uppercase promo code input & preview
    const promoInput = document.getElementById("tpPromoCodeInput");
    const promoPreview = document.getElementById("tpPromoCodePreview");
    if (promoInput) {
      promoInput.addEventListener("input", () => {
        const clean = promoInput.value.toUpperCase().replace(/[^A-Z0-9_-]/g, "");
        promoInput.value = clean;
        if (promoPreview) {
          promoPreview.textContent = clean || "VIP-NAME";
        }
      });
    }

    // Modal elements
    const modal = document.getElementById("tpSuccessModal");
    const modalCloseBtn = document.getElementById("tpModalCloseBtn");
    const modalRef = document.getElementById("tpModalRef");
    const modalCode = document.getElementById("tpModalCode");
    const alertBox = document.getElementById("tpFormAlert");
    const submitBtn = document.getElementById("tpSubmitBtn");

    if (modalCloseBtn && modal) {
      modalCloseBtn.addEventListener("click", () => {
        modal.classList.remove("active");
      });
      modal.addEventListener("click", (e) => {
        if (e.target === modal) modal.classList.remove("active");
      });
    }

    form.addEventListener("submit", async (e) => {
      e.preventDefault();

      if (alertBox) {
        alertBox.className = "tp-form-alert";
        alertBox.textContent = "";
      }

      const selectedRoleRadio = form.querySelector('input[name="talentRole"]:checked');
      const fullName = (document.getElementById("tpFullName")?.value || "").trim();
      const email = (document.getElementById("tpEmail")?.value || "").trim();
      const whatsapp = (document.getElementById("tpWhatsapp")?.value || "").trim();
      const socialHandle = (document.getElementById("tpSocial")?.value || "").trim();
      const promoCode = (promoInput?.value || "").trim();
      const notes = (document.getElementById("tpNotes")?.value || "").trim();
      const role = selectedRoleRadio ? selectedRoleRadio.value : "Creator / Influencer";

      if (!fullName || !email || !whatsapp || !socialHandle || !promoCode) {
        if (alertBox) {
          alertBox.classList.add("error");
          alertBox.textContent = currentLang === "ar"
            ? "يرجى تعبئة جميع الحقول الإلزامية قبل الإرسال."
            : "Please fill in all required fields before submitting.";
        }
        return;
      }

      // UI Loading state
      if (submitBtn) {
        submitBtn.disabled = true;
        const btnText = submitBtn.querySelector(".tp-submit-text");
        const btnSpinner = submitBtn.querySelector(".tp-spinner");
        if (btnText) {
          btnText.textContent = currentLang === "ar" ? "جارٍ إرسال الطلب..." : "Submitting Application...";
        }
        if (btnSpinner) {
          btnSpinner.classList.remove("hidden");
        }
      }

      try {
        const response = await fetch("/api/talent-partnership", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            fullName,
            role,
            email,
            whatsapp,
            socialHandle,
            promoCode,
            notes
          })
        });

        const result = await response.json().catch(() => ({}));

        if (response.ok && result.ok) {
          // Success: Show Luxury Confirmation Modal
          if (modalRef) modalRef.textContent = result.reference || "7Z-TP-PENDING";
          if (modalCode) modalCode.textContent = result.promoCode || promoCode;
          if (modal) modal.classList.add("active");

          form.reset();
          if (promoPreview) promoPreview.textContent = "VIP-NAME";
          // Reset role card active
          roleCards.forEach((c, idx) => c.classList.toggle("active", idx === 0));
        } else {
          // Error notification
          if (alertBox) {
            alertBox.classList.add("error");
            alertBox.textContent = result.error || (
              currentLang === "ar"
                ? "حدث خطأ أثناء إرسال الطلب. يرجى المحاولة ثانية أو التواصل عبر الواتساب."
                : "An error occurred while submitting. Please try again or message us on WhatsApp."
            );
          }
        }
      } catch (err) {
        console.error("Submission failed:", err);
        if (alertBox) {
          alertBox.classList.add("error");
          alertBox.textContent = currentLang === "ar"
            ? "تعذر الاتصال بالخادم. يرجى التحقق من اتصال الإنترنت أو التواصل المباشر عبر الواتساب."
            : "Network error occurred. Please check your internet connection or reach out on WhatsApp.";
        }
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          const btnText = submitBtn.querySelector(".tp-submit-text");
          const btnSpinner = submitBtn.querySelector(".tp-spinner");
          if (btnText) {
            btnText.textContent = currentLang === "ar" ? "إرسال طلب الشراكة الرسمي" : "Submit Partnership Application";
          }
          if (btnSpinner) {
            btnSpinner.classList.add("hidden");
          }
        }
      }
    });
  }

  // --- Initialize All Components on DOMContentLoaded ---
  document.addEventListener("DOMContentLoaded", () => {
    // 1. Language Initialization
    const initialLang = document.documentElement.lang === "ar" ? "ar" : "en";
    setLanguage(initialLang);

    // Lang toggle buttons
    document.getElementById("btnLangEn")?.addEventListener("click", () => setLanguage("en"));
    document.getElementById("btnLangAr")?.addEventListener("click", () => setLanguage("ar"));

    // 2. Theme Initialization
    const initialTheme = document.documentElement.dataset.theme === "light" ? "light" : "dark";
    setTheme(initialTheme);
    document.getElementById("themeToggleBtn")?.addEventListener("click", toggleTheme);

    // 3. Calculator Event Listeners
    const slider = document.getElementById("salesSlider");
    if (slider) {
      slider.addEventListener("input", updateCalculatorDisplay);
    }

    document.querySelectorAll("[data-calc-preset]").forEach(btn => {
      btn.addEventListener("click", () => {
        const val = btn.getAttribute("data-calc-preset");
        if (slider && val) {
          slider.value = val;
          updateCalculatorDisplay();
        }
      });
    });

    // 4. Mobile Menu
    initMobileMenu();

    // 5. FAQ Accordion
    initFaq();

    // 6. Application Form
    initApplicationForm();

    // Initial Calculator update
    updateCalculatorDisplay();
  });
})();
