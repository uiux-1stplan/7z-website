import { chromium } from "playwright-core";
import fs from "node:fs";
import path from "node:path";

const VIEWPORTS = [
  { name: "Desktop", width: 1440, height: 900, isMobile: false },
  { name: "Mobile", width: 390, height: 844, isMobile: true, userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1" }
];

const TARGETS = [
  {
    url: "https://7z-magic.com/marketplace/",
    name: "marketplace",
    check: async (page, vp) => {
      const results = {};
      // Wait for catalog or products
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      
      // Check catalog items
      const catalogCount = await page.evaluate(() => {
        const cards = document.querySelectorAll("[data-product-id], .product-card, .catalog-card, .course-card, .marketplace-card");
        return cards.length;
      });
      results.catalogCount = catalogCount;

      // Check currency converter or JOD references
      const hasCurrency = await page.evaluate(() => {
        const bodyText = document.body.innerText;
        return bodyText.includes("0.708") || bodyText.includes("JOD") || bodyText.includes("USD");
      });
      results.hasCurrency = hasCurrency;

      // Check CliQ & Western Union UI
      const hasCliqInfo = await page.evaluate(() => {
        const text = document.body.innerText;
        return (text.includes("SANZI") || text.includes("962797020089") || text.includes("CliQ") || text.includes("Western Union"));
      });
      results.hasCliqInfo = hasCliqInfo;

      // Check Lead Magnets
      const hasLeadMagnets = await page.evaluate(() => {
        const html = document.documentElement.innerHTML;
        return html.includes("7Z-Magic-5000-AI-Prompts-Vault.pdf") || html.includes("7Z-AI-Video-Creation-Handbook.pdf") || html.includes("Vault") || html.includes("Handbook");
      });
      results.hasLeadMagnets = hasLeadMagnets;

      return results;
    }
  },
  {
    url: "https://majara.7z-magic.com/",
    name: "majara_lms",
    check: async (page, vp) => {
      const results = {};
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
      
      const pageInfo = await page.evaluate(() => {
        const bodyText = document.body.innerText;
        return {
          title: document.title,
          hasLogin: !!document.querySelector("input[type='password'], input[type='email'], #login-form, .login-box, button"),
          bodySnippet: bodyText.slice(0, 300)
        };
      });
      results.pageInfo = pageInfo;
      return results;
    }
  },
  {
    url: "https://7z-magic.com/talent-partnership",
    name: "talent_partnership",
    check: async (page, vp) => {
      const results = {};
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

      const details = await page.evaluate(() => {
        const html = document.documentElement;
        const dir = html.getAttribute("dir") || document.body.getAttribute("dir");
        const bodyText = document.body.innerText;
        const hasDeck = document.documentElement.innerHTML.includes("7Z-Magic-Influencer-Partnership-Deck.pdf");
        const hasForm = !!document.querySelector("form, [data-form='talent'], #talent-form, input[type='text'], input[type='email']");
        const hasCalculator = bodyText.includes("20%") || bodyText.includes("25%") || bodyText.includes("15%") || bodyText.includes("Commission") || bodyText.includes("عمولة");
        return { dir, hasDeck, hasForm, hasCalculator };
      });
      results.details = details;
      return results;
    }
  },
  {
    url: "https://7z-magic.com/admin/",
    name: "admin",
    check: async (page, vp) => {
      const results = {};
      await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});

      const adminInfo = await page.evaluate(() => {
        const html = document.documentElement.innerHTML;
        const isClerk = html.includes("clerk") || html.includes("sign-in") || !!document.querySelector(".cl-rootBox, #clerk-mount, [data-clerk]");
        return {
          title: document.title,
          isClerk,
          currentUrl: window.location.href
        };
      });
      results.adminInfo = adminInfo;
      return results;
    }
  }
];

async function run() {
  console.log("🚀 Starting Pre-Migration Live Flow Audit on Production...");
  const outDir = path.resolve("scratch/live_audit_reports");
  if (!fs.existsSync(outDir)) {
    fs.mkdirSync(outDir, { recursive: true });
  }

  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome", headless: true });
  } catch {
    browser = await chromium.launch({ channel: "msedge", headless: true });
  }

  const auditReport = [];
  let totalErrors = 0;

  for (const target of TARGETS) {
    for (const vp of VIEWPORTS) {
      console.log(`\n--- Auditing [${target.name}] on [${vp.name} (${vp.width}x${vp.height})] ---`);
      const context = await browser.newContext({
        viewport: { width: vp.width, height: vp.height },
        isMobile: vp.isMobile,
        userAgent: vp.userAgent
      });

      const page = await context.newPage();
      const consoleErrors = [];
      const cspViolations = [];
      const failedRequests = [];

      page.on("console", msg => {
        if (msg.type() === "error") {
          const text = msg.text();
          // Filter out benign 3rd party tracker / font noise if any, or capture
          consoleErrors.push(text);
        }
      });

      page.on("pageerror", err => {
        consoleErrors.push(`PageError: ${err.message}`);
      });

      page.on("requestfailed", req => {
        failedRequests.push(`${req.method()} ${req.url()} - ${req.failure()?.errorText}`);
      });

      page.on("response", res => {
        const status = res.status();
        if (status >= 400 && !res.url().includes("favicon") && !res.url().includes("analytics")) {
          failedRequests.push(`HTTP ${status} on ${res.url()}`);
        }
        const csp = res.headers()["content-security-policy"];
        if (csp && csp.includes("report-uri")) {
          // CSP header present
        }
      });

      let response;
      try {
        response = await page.goto(target.url, { waitUntil: "domcontentloaded", timeout: 30000 });
      } catch (e) {
        console.error(`❌ Navigation error for ${target.url}: ${e.message}`);
        auditReport.push({ target: target.name, viewport: vp.name, error: e.message });
        totalErrors++;
        await context.close();
        continue;
      }

      const status = response ? response.status() : "none";
      console.log(`Response Status: ${status}`);

      // Run specific checks
      let checkResults = {};
      try {
        checkResults = await target.check(page, vp);
      } catch (err) {
        consoleErrors.push(`Check failed: ${err.message}`);
      }

      // Verify geometry: body bounding box
      const bodyBox = await page.evaluate(() => {
        const body = document.body;
        return {
          scrollWidth: body.scrollWidth,
          scrollHeight: body.scrollHeight,
          clientWidth: body.clientWidth,
          clientHeight: body.clientHeight
        };
      });

      // Screenshot for visual inspection
      const screenshotPath = path.join(outDir, `${target.name}-${vp.name}.png`);
      await page.screenshot({ path: screenshotPath, fullPage: false });

      const entry = {
        target: target.name,
        url: target.url,
        viewport: vp.name,
        httpStatus: status,
        consoleErrors,
        failedRequests,
        bodyBox,
        checkResults,
        screenshot: screenshotPath
      };

      console.log(`Results for ${target.name} [${vp.name}]:`);
      console.log(`- Console errors: ${consoleErrors.length}`);
      console.log(`- Failed requests: ${failedRequests.length}`);
      console.log(`- Checks:`, JSON.stringify(checkResults, null, 2));

      auditReport.push(entry);
      await context.close();
    }
  }

  await browser.close();

  fs.writeFileSync(path.join(outDir, "audit_summary.json"), JSON.stringify(auditReport, null, 2), "utf8");
  console.log(`\nAudit complete. Summary written to ${path.join(outDir, "audit_summary.json")}`);
}

run().catch(err => {
  console.error("Fatal audit error:", err);
  process.exit(1);
});
