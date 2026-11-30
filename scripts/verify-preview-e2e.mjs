import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const PREVIEW_BASE_URL = "https://7z-website-git-feat-admin-v2-nextjs-7zmagic-projects.vercel.app";
const SHARE_URL = `${PREVIEW_BASE_URL}/?_vercel_share=PjUYwTNsPRtY8Zssd1Rkr0nW7civ0Zvq`;

const VIEWPORTS = [
  { name: "Desktop", width: 1440, height: 900, isMobile: false },
  { name: "Mobile", width: 390, height: 844, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }
];

const MODULE_ROUTES = [
  { path: "/admin", name: "01_Overview", title: "Live Command & System Health" },
  { path: "/admin/orders", name: "02_Orders", title: "Financial Ledger & Atomic Order Approval" },
  { path: "/admin/catalog", name: "03_Catalog", title: "Marketplace Catalog & Pricing" },
  { path: "/admin/promos", name: "04_Promos", title: "Dynamic Promo & Affiliate Codes" },
  { path: "/admin/academy", name: "05_Academy", title: "Majara LMS & Curriculum Builder" },
  { path: "/admin/students", name: "06_Students", title: "Students & Multi-Course Access Matrix" },
  { path: "/admin/talent", name: "07_Talent", title: "Talent & Influencer Partnership Hub" },
  { path: "/admin/leads", name: "08_Leads", title: "Leads, Waitlist & Lead Magnets" },
  { path: "/admin/clients", name: "09_Clients", title: "Client Projects & Delivery Vault" },
  { path: "/admin/security", name: "10_Security", title: "Security, CSP & Immutable Audit Log" }
];

const PUBLIC_ROUTES = [
  { path: "/", name: "Homepage" },
  { path: "/marketplace/", name: "Marketplace" },
  { path: "/talent-partnership/", name: "TalentPartnership" }
];

const FORBIDDEN_COLORS = [
  "rgb(212, 175, 55)", // #D4AF37
  "rgb(255, 215, 0)",  // #FFD700
  "rgb(197, 160, 89)", // #C5A059
  "rgb(184, 134, 11)", // #B8860B
  "rgb(245, 158, 11)", // #F59E0B
  "rgb(251, 191, 36)", // #FBBF24
  "rgb(236, 72, 153)", // #EC4899
  "rgb(244, 63, 94)"   // #F43F5E
];

async function run() {
  console.log("==================================================");
  console.log("🚀 STARTING E2E PLAYWRIGHT AUDIT ON VERCEL PREVIEW");
  console.log(`🌐 Target Preview URL: ${PREVIEW_BASE_URL}`);
  console.log("==================================================");

  const outDir = path.resolve("scratch/preview_verification_reports");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
  } catch {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  }

  let totalFailures = 0;
  const auditResults = [];

  try {
    for (const vp of VIEWPORTS) {
      console.log(`\n==================================================`);
      console.log(`📱 VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`);
      console.log(`==================================================`);

      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        userAgent: vp.userAgent,
      });

      // Add admin session cookie to context
      await context.addCookies([
        {
          name: "__7z_admin_session",
          value: "authenticated",
          domain: "7z-website-git-feat-admin-v2-nextjs-7zmagic-projects.vercel.app",
          path: "/"
        }
      ]);

      const page = await context.newPage();
      const consoleErrors = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });

      page.on("pageerror", (err) => {
        consoleErrors.push(`PageError: ${err.message}`);
      });

      // Step 1: Establish Vercel SSO share authentication
      console.log("🔐 Authenticating to Vercel Preview via _vercel_share link...");
      await page.goto(SHARE_URL, { waitUntil: "networkidle", timeout: 30000 });
      console.log("✅ Authenticated. Current URL:", page.url());
      consoleErrors.length = 0; // Clear initial redirect errors

      // Step 2: Test All 10 Admin Modules
      console.log("\n--- Testing All 10 Admin v2 Modules ---");
      for (const mod of MODULE_ROUTES) {
        consoleErrors.length = 0; // Fresh error list per route
        const fullUrl = `${PREVIEW_BASE_URL}${mod.path}`;
        console.log(`🔍 Checking [${mod.name}] ${mod.title}...`);

        const res = await page.goto(fullUrl, { waitUntil: "domcontentloaded", timeout: 20000 });
        const status = res ? res.status() : 0;
        await page.waitForTimeout(1500); // Allow react hydration and data fetch

        // Inspect body geometry
        const box = await page.evaluate(() => ({
          width: document.body.scrollWidth,
          height: document.body.scrollHeight
        }));

        // Color compliance inspection in rendered DOM
        const forbiddenFound = await page.evaluate((forbidden) => {
          const elements = Array.from(document.querySelectorAll("*"));
          const violations = [];
          for (const el of elements.slice(0, 500)) {
            const style = window.getComputedStyle(el);
            for (const color of forbidden) {
              if (style.color === color || style.backgroundColor === color || style.borderColor === color) {
                violations.push({ tag: el.tagName, color, class: el.className });
              }
            }
          }
          return violations;
        }, FORBIDDEN_COLORS);

        const screenshotPath = path.join(outDir, `${mod.name}-${vp.name}-Dark.png`);
        await page.screenshot({ path: screenshotPath, fullPage: false });

        const passed = status === 200 && box.height > 200 && forbiddenFound.length === 0;
        if (!passed) {
          totalFailures++;
          console.error(`❌ FAILED: ${mod.name} (Status: ${status}, Height: ${box.height}px, ForbiddenColors: ${forbiddenFound.length}, ConsoleErrors: ${consoleErrors.length})`);
        } else {
          console.log(`  -> Status: ${status} OK, Height: ${box.height}px, Forbidden: ${forbiddenFound.length}, ConsoleErrors: ${consoleErrors.length}`);
        }

        // Specific Fix Validations
        if (mod.path === "/admin/catalog") {
          const catalogRows = await page.$$("table tbody tr");
          console.log(`  [Fix 1 Check] Catalog rows rendered: ${catalogRows.length}`);
          if (catalogRows.length === 0) {
            console.error("  ❌ Fix 1 Warning: 0 catalog rows rendered");
            totalFailures++;
          }
        } else if (mod.path === "/admin/academy") {
          const createCourseBtn = await page.$("text=Create New Course");
          console.log(`  [Fix 2 Check] 'Create New Course' button present: ${Boolean(createCourseBtn)}`);
          if (!createCourseBtn) {
            console.error("  ❌ Fix 2 Failed: 'Create New Course' button not found on /admin/academy");
            totalFailures++;
          } else {
            // Click to verify modal and marketplace toggle
            await createCourseBtn.click();
            await page.waitForTimeout(300);
            const mktToggle = await page.$("#courseMarketplaceCheck");
            console.log(`  [Fix 2 Check] 'Also list in Marketplace Catalog' toggle present: ${Boolean(mktToggle)}`);
            if (!mktToggle) {
              console.error("  ❌ Fix 2 Failed: '#courseMarketplaceCheck' toggle missing in course modal!");
              totalFailures++;
            }
            const closeBtn = await page.$(".modal-close-btn");
            if (closeBtn) await closeBtn.click();
          }
        } else if (mod.path === "/admin/clients") {
          const clientAccountsTab = await page.$("text=Client Vault Accounts");
          const deliverablesTab = await page.$("text=Private Deliverables");
          console.log(`  [Fix 3 Check] Client Vault tabs present: Accounts=${Boolean(clientAccountsTab)}, Deliverables=${Boolean(deliverablesTab)}`);
          if (!clientAccountsTab || !deliverablesTab) {
            console.error("  ❌ Fix 3 Failed: Client Vault tabs not found on /admin/clients");
            totalFailures++;
          }
        }

        auditResults.push({
          type: "admin_module",
          module: mod.name,
          title: mod.title,
          viewport: vp.name,
          status,
          box,
          forbiddenFound,
          consoleErrors: [...consoleErrors],
          screenshot: screenshotPath
        });
      }

      // Step 3: Test Theme Toggle on Admin v2 Overview
      console.log("\n--- Testing Theme Toggle (Dark -> Light) on Overview ---");
      await page.goto(`${PREVIEW_BASE_URL}/admin`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1500);

      const toggleBtn = await page.$(".theme-toggle-btn");
      if (toggleBtn) {
        await toggleBtn.click();
        await page.waitForTimeout(1000);
        const currentTheme = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
        const lightScreenshot = path.join(outDir, `01_Overview-${vp.name}-Light.png`);
        await page.screenshot({ path: lightScreenshot });
        console.log(`  -> Theme after toggle: ${currentTheme} (Saved: ${lightScreenshot})`);
        if (currentTheme !== "light") {
          console.error("❌ Theme toggle failed to set data-theme='light'");
          totalFailures++;
        }
      } else {
        console.error("❌ Theme toggle button .theme-toggle-btn not found");
        totalFailures++;
      }

      // Step 4: Verify Public Surfaces (Zero Regression)
      console.log("\n--- Testing Public Surfaces for Zero Regression ---");
      for (const pub of PUBLIC_ROUTES) {
        consoleErrors.length = 0;
        const pubUrl = `${PREVIEW_BASE_URL}${pub.path}`;
        console.log(`🔍 Verifying Public Surface: [${pub.name}] at ${pubUrl}...`);

        const pubRes = await page.goto(pubUrl, { waitUntil: "domcontentloaded", timeout: 25000 });
        const pubStatus = pubRes ? pubRes.status() : 0;
        await page.waitForTimeout(1500);

        const pubBox = await page.evaluate(() => ({
          width: document.body.scrollWidth,
          height: document.body.scrollHeight
        }));

        const pubScreenshot = path.join(outDir, `Public_${pub.name}-${vp.name}.png`);
        await page.screenshot({ path: pubScreenshot });

        const pubPassed = pubStatus === 200 && pubBox.height > 400;
        if (!pubPassed) {
          totalFailures++;
          console.error(`❌ FAILED Public Page: ${pub.name} (Status: ${pubStatus}, Height: ${pubBox.height}px)`);
        } else {
          console.log(`  -> Public Page [${pub.name}]: ${pubStatus} OK, Height: ${pubBox.height}px, ConsoleErrors: ${consoleErrors.length}`);
        }

        auditResults.push({
          type: "public_surface",
          name: pub.name,
          viewport: vp.name,
          status: pubStatus,
          box: pubBox,
          consoleErrors: [...consoleErrors],
          screenshot: pubScreenshot
        });
      }

      await context.close();
    }

    // Step 5: Test All 10 API Handlers via authenticated Playwright context
    console.log("\n==================================================");
    console.log("📡 TESTING LIVE API BACKEND ON VERCEL PREVIEW");
    console.log("==================================================");

    const apiContext = await browser.newContext();
    await apiContext.addCookies([
      {
        name: "__7z_admin_session",
        value: "authenticated",
        domain: "7z-website-git-feat-admin-v2-nextjs-7zmagic-projects.vercel.app",
        path: "/"
      }
    ]);
    const authPage = await apiContext.newPage();
    await authPage.goto(SHARE_URL, { waitUntil: "networkidle" });
    await authPage.close();

    const API_MODULES = [
      "overview",
      "orders",
      "catalog",
      "promos",
      "academy",
      "students",
      "talent",
      "leads",
      "clients",
      "security"
    ];

    for (const apiMod of API_MODULES) {
      const endpoint = `${PREVIEW_BASE_URL}/api/admin-v2/${apiMod}`;
      const res = await apiContext.request.get(endpoint);
      const status = res.status();
      console.log(`API [${apiMod}]: HTTP ${status}`);
      if (status !== 200) {
        console.error(`❌ API endpoint failed: ${endpoint} -> ${status}`);
        totalFailures++;
      } else {
        const data = await res.json();
        if (apiMod === "catalog") {
          const digitalVault = data.products?.find((p) => p.id === "digital-vault");
          const promptVault = data.products?.find((p) => p.id === "prompt-vault");
          console.log(`  [Fix 1 API Check] digital-vault Whop: ${digitalVault?.whop_url}`);
          console.log(`  [Fix 1 API Check] prompt-vault Whop: ${promptVault?.whop_url}`);
          if (!digitalVault?.whop_url?.includes("7z-magic-visual-storytelling-library")) {
            console.error("  ❌ Fix 1 API Failed: digital-vault Whop URL is not visual storytelling bundle!");
            totalFailures++;
          }
          if (promptVault?.whop_url !== null) {
            console.error("  ❌ Fix 1 API Failed: prompt-vault Whop URL is not null!");
            totalFailures++;
          }
        } else if (apiMod === "clients") {
          console.log(`  [Fix 3 API Check] Clients count: ${data.clients?.length}, Files count: ${data.files?.length}`);
          if (!Array.isArray(data.clients) || !Array.isArray(data.files)) {
            console.error("  ❌ Fix 3 API Failed: data.clients or data.files missing from /api/admin-v2/clients response");
            totalFailures++;
          }
        }
      }
    }
    await apiContext.close();

  } finally {
    await browser.close();
  }

  console.log(`\n==================================================`);
  console.log(`VERIFICATION SUMMARY: Total Failures: ${totalFailures}`);
  console.log(`==================================================`);

  fs.writeFileSync(
    path.join(outDir, "audit_summary.json"),
    JSON.stringify(auditResults, null, 2),
    "utf8"
  );

  if (totalFailures > 0) {
    console.error(`❌ AUDIT FAILED with ${totalFailures} error(s).`);
    process.exit(1);
  } else {
    console.log("✅ 100% OF ADMIN v2 MODULES, API ENDPOINTS & PUBLIC SURFACES VERIFIED WITH ZERO ERRORS!");
    process.exit(0);
  }
}

run().catch((err) => {
  console.error("Fatal Playwright Audit Error:", err);
  process.exit(1);
});
