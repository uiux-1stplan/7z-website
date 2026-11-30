import { chromium } from "playwright-core";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const PORT = 3005;
const BASE_URL = `http://localhost:${PORT}`;

const VIEWPORTS = [
  { name: "Desktop", width: 1440, height: 900, isMobile: false },
  { name: "Mobile", width: 390, height: 844, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }
];

const MODULE_ROUTES = [
  { path: "/admin", name: "01_Overview", title: "Overview" },
  { path: "/admin/orders", name: "02_Orders", title: "Orders & Receipts" },
  { path: "/admin/catalog", name: "03_Catalog", title: "Catalog Manager" },
  { path: "/admin/promos", name: "04_Promos", title: "Promo Engine" },
  { path: "/admin/academy", name: "05_Academy", title: "Academy Builder" },
  { path: "/admin/students", name: "06_Students", title: "Students & Access" },
  { path: "/admin/talent", name: "07_Talent", title: "Talent Hub" },
  { path: "/admin/leads", name: "08_Leads", title: "Leads & Vault" },
  { path: "/admin/clients", name: "09_Clients", title: "Clients & Vault" },
  { path: "/admin/security", name: "10_Security", title: "Security & Logs" }
];

const PUBLIC_ROUTES = [
  "/",
  "/marketplace/",
  "/talent-partnership/"
];

async function waitForServer(url, timeoutMs = 30000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${url}/admin`);
      if (res.status === 200 || res.status === 304 || res.status === 307) {
        return true;
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 500));
  }
  return false;
}

async function run() {
  console.log("🚀 Launching Next.js Production Server for E2E Verification...");
  const server = spawn("cmd.exe", ["/c", `npx next start -p ${PORT}`], {
    stdio: "inherit",
    env: { ...process.env, PORT: String(PORT), NODE_ENV: "production" }
  });

  const ready = await waitForServer(BASE_URL);
  if (!ready) {
    console.error("❌ Next.js server failed to respond within 30s.");
    server.kill();
    process.exit(1);
  }
  console.log(`✅ Next.js server live at ${BASE_URL}`);

  const outDir = path.resolve("scratch/e2e_admin_v2_reports");
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
  } catch {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  }

  let totalFailures = 0;
  const results = [];

  try {
    for (const vp of VIEWPORTS) {
      console.log(`\n==================================================`);
      console.log(`🧪 TESTING VIEWPORT: ${vp.name} (${vp.width}x${vp.height})`);
      console.log(`==================================================`);

      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        userAgent: vp.userAgent,
        extraHTTPHeaders: {
          cookie: "__7z_admin_session=authenticated"
        }
      });

      const page = await context.newPage();
      const consoleErrors = [];

      page.on("console", (msg) => {
        if (msg.type() === "error") {
          consoleErrors.push(msg.text());
        }
      });

      // 1. Test All 10 Modules
      for (const mod of MODULE_ROUTES) {
        const url = `${BASE_URL}${mod.path}`;
        console.log(`Checking [${mod.name}] at ${url}...`);

        const res = await page.goto(url, { waitUntil: "domcontentloaded", timeout: 15000 });
        const status = res ? res.status() : 0;

        await page.waitForTimeout(1000); // Allow react hydration and data fetch

        // Verify body bounding box
        const box = await page.evaluate(() => ({
          width: document.body.scrollWidth,
          height: document.body.scrollHeight
        }));

        // Screenshot
        const screenshotPath = path.join(outDir, `${mod.name}-${vp.name}-Dark.png`);
        await page.screenshot({ path: screenshotPath });

        const passed = status === 200 && box.height > 200;
        if (!passed) totalFailures++;

        console.log(`  -> Status: ${status}, Height: ${box.height}px, Console Errors: ${consoleErrors.length}`);

        results.push({
          module: mod.name,
          viewport: vp.name,
          status,
          box,
          consoleErrors: [...consoleErrors],
          screenshot: screenshotPath
        });

        consoleErrors.length = 0; // reset
      }

      // 2. Test Instant Theme Toggle on Overview
      console.log(`Testing Theme Toggle (Dark -> Light -> Dark)...`);
      await page.goto(`${BASE_URL}/admin`, { waitUntil: "domcontentloaded" });
      await page.waitForTimeout(1000);

      // Click theme toggle button
      await page.click(".theme-toggle-btn");
      await page.waitForTimeout(500);

      const lightThemeAttr = await page.evaluate(() => document.documentElement.getAttribute("data-theme"));
      const lightScreenshot = path.join(outDir, `01_Overview-${vp.name}-Light.png`);
      await page.screenshot({ path: lightScreenshot });

      console.log(`  -> Theme after toggle: ${lightThemeAttr} (Screenshot: ${lightScreenshot})`);
      if (lightThemeAttr !== "light") {
        console.error("❌ Theme toggle failed to set data-theme='light'");
        totalFailures++;
      }

      // 3. Test Public Pages for Regression
      for (const pubPath of PUBLIC_ROUTES) {
        const pubUrl = `${BASE_URL}${pubPath}`;
        console.log(`Verifying Public Page: ${pubUrl}...`);
        const pubRes = await page.goto(pubUrl, { waitUntil: "domcontentloaded", timeout: 15000 });
        const pubStatus = pubRes ? pubRes.status() : 0;
        await page.waitForTimeout(1000);

        if (pubStatus !== 200) {
          console.error(`❌ Public page ${pubPath} returned HTTP ${pubStatus}`);
          totalFailures++;
        } else {
          console.log(`  -> Public page ${pubPath}: 200 OK`);
        }
      }

      await context.close();
    }
  } finally {
    await browser.close();
    server.kill();
  }

  console.log(`\n==================================================`);
  console.log(`E2E TEST SUMMARY: ${results.length} module tests completed. Total Failures: ${totalFailures}`);
  console.log(`==================================================`);

  fs.writeFileSync(path.join(outDir, "test_summary.json"), JSON.stringify(results, null, 2), "utf8");

  if (totalFailures > 0) {
    console.error("❌ E2E Verification failed.");
    process.exit(1);
  } else {
    console.log("✅ 100% OF ADMIN v2 MODULES & PUBLIC PAGES PASSED E2E VERIFICATION!");
    process.exit(0);
  }
}

run().catch((err) => {
  console.error("Fatal E2E test error:", err);
  process.exit(1);
});
