import fs from "node:fs";
import path from "node:path";

const ARCHIVE_DIRS = new Set([
  "_CLEAN_BASELINES",
  "_SAFE_BACKUPS",
  "7Z-Magic-Website_MASTER",
  "7Z_Digital_Marketplace",
  "7Z-Magic-Website_ANALYTICS_BACKUP_20261003_185302",
  "7Z-Website-Audit-Report",
  ".git",
  ".next",
  ".vercel",
  "node_modules",
  "scratch"
]);

const FORBIDDEN_COLOR_PATTERNS = [
  { name: "Gold Hex #D4AF37", regex: /#d4af37/i },
  { name: "Gold Hex #FFD700", regex: /#ffd700/i },
  { name: "Gold Hex #C5A059", regex: /#c5a059/i },
  { name: "Gold Hex #B8860B", regex: /#b8860b/i },
  { name: "Gold Hex #E6C35C", regex: /#e6c35c/i },
  { name: "Amber-Gold #F59E0B", regex: /#f59e0b/i },
  { name: "Amber-Gold #FBBF24", regex: /#fbbf24/i },
  { name: "Amber-Gold #D97706", regex: /#d97706/i },
  { name: "Pink Hex #EC4899", regex: /#ec4899/i },
  { name: "Rose/Pink Hex #F43F5E", regex: /#f43f5e/i },
  { name: "Pink Hex #DB2777", regex: /#db2777/i },
  { name: "Rose Hex #E11D48", regex: /#e11d48/i },
  { name: "HotPink Hex #FF69B4", regex: /#ff69b4/i },
  { name: "DeepPink Hex #FF1493", regex: /#ff1493/i },
  { name: "LightPink Hex #F472B6", regex: /#f472b6/i }
];

const LEGACY_PROMO_CODES = [
  "ENG7SANZ",
  "HASSAN10",
  "HASSAN25",
  "7ZVIP",
  "MAGIC15",
  "DIRECT15",
  "SHAAS25"
];

const errors = [];
const warnings = [];

function walk(dir, fileCallback) {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (ARCHIVE_DIRS.has(entry.name)) continue;
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walk(fullPath, fileCallback);
    } else if (entry.isFile()) {
      fileCallback(fullPath);
    }
  }
}

console.log("🔍 Running Pre-Deploy Automated Audit & Guardrails...");

// 1. Audit scripts to ensure none touches or mutates _CLEAN_BASELINES or _SAFE_BACKUPS
const scriptsDir = path.resolve("scripts");
if (fs.existsSync(scriptsDir)) {
  const scriptFiles = fs.readdirSync(scriptsDir);
  for (const file of scriptFiles) {
    if (file === "predeploy-audit.mjs" || file === "verify-design.mjs" || file === "sync-golden-backup.mjs") continue;
    const scriptPath = path.join(scriptsDir, file);
    if (fs.statSync(scriptPath).isFile()) {
      const code = fs.readFileSync(scriptPath, "utf8");
      // Check if any script writes to or modifies _CLEAN_BASELINES or _SAFE_BACKUPS
      if (/(?:write|unlink|rmSync|copyFile|mkdirSync|renameSync)[\s\S]{0,100}(?:_CLEAN_BASELINES|_SAFE_BACKUPS)/i.test(code)) {
        errors.push(`Script mutates archive directory: ${file}`);
      }
    }
  }
}

// 2. Audit all active files
walk(".", (filePath) => {
  const ext = path.extname(filePath).toLowerCase();
  const relPath = path.relative(".", filePath).replace(/\\/g, "/");

  // Check HTML & TSX for inline onclick or style
  if (ext === ".html" || ext === ".tsx") {
    // Only check active production files (not legacy archived pages or test fixtures)
    const content = fs.readFileSync(filePath, "utf8");
    
    // Check for inline onclick=""
    const onclickMatches = content.match(/\bonclick\s*=\s*["'][^"']*["']/gi);
    if (onclickMatches && onclickMatches.length > 0) {
      errors.push(`Inline onclick found in ${relPath} (${onclickMatches.length} occurrences)`);
    }

    // Check for inline style="" (Strict CSP requirement)
    // Note: React style JSX props in TSX are objects (style={{...}}), but raw HTML style="" is forbidden
    const styleMatches = content.match(/\bstyle\s*=\s*["'][^"']+["']/gi);
    if (styleMatches && styleMatches.length > 0) {
      errors.push(`Inline style attribute found in ${relPath} (${styleMatches.length} occurrences): ${styleMatches.slice(0, 3).join(", ")}`);
    }
  }

  // Check CSS stylesheets for forbidden gold / pink tokens
  if (ext === ".css") {
    const cssContent = fs.readFileSync(filePath, "utf8");
    for (const { name, regex } of FORBIDDEN_COLOR_PATTERNS) {
      if (regex.test(cssContent)) {
        errors.push(`Forbidden color [${name}] in active stylesheet: ${relPath}`);
      }
    }
  }

  // Check frontend / API code for hardcoded legacy promo codes
  if ([".html", ".js", ".mjs", ".ts", ".tsx"].includes(ext)) {
    // Don't flag this audit script itself
    if (relPath === "scripts/predeploy-audit.mjs") return;

    const code = fs.readFileSync(filePath, "utf8");
    for (const promo of LEGACY_PROMO_CODES) {
      // Look for promo code as a string literal
      const promoRegex = new RegExp(`["'\`]${promo}["'\`]`, "i");
      if (promoRegex.test(code)) {
        errors.push(`Hardcoded legacy promo code [${promo}] in ${relPath}`);
      }
    }
  }
});

console.log("\n==========================================");
console.log(`Pre-Deploy Audit Findings: ${errors.length} error(s), ${warnings.length} warning(s)`);
console.log("==========================================");

if (errors.length > 0) {
  console.error("\n❌ PRE-DEPLOY AUDIT FAILED with the following violations:");
  errors.forEach((err, idx) => {
    console.error(`  ${idx + 1}. ${err}`);
  });
  console.error("\nPlease resolve all violations before deploying.\n");
  process.exit(1);
} else {
  console.log("\n✅ ALL GUARDRAILS PASSED (0 CSP violations, 0 forbidden colors, 0 hardcoded promo codes, 0 archive mutations).\n");
  process.exit(0);
}
