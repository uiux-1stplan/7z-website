import { neon } from "@neondatabase/serverless";
import fs from "node:fs";

const envText = fs.readFileSync(".env.local", "utf8");
const match = envText.match(/DATABASE_URL=["']?([^"'\r\n]+)/);
if (!match) {
  console.error("No DATABASE_URL found");
  process.exit(1);
}
const sql = neon(match[1]);

async function run() {
  console.log("⚡ Auditing and updating marketplace_products Whop URLs in Neon DB...");

  // 1. digital-vault -> visualStorytellingBundle
  await sql`
    UPDATE marketplace_products
    SET whop_url = 'https://whop.com/7z-magic/7z-magic-visual-storytelling-library-5-practical-guides-english/',
        updated_at = NOW()
    WHERE id = 'digital-vault';
  `;
  console.log("✅ Updated digital-vault Whop URL");

  // 2. prompt-vault -> null (Free lead magnet PDF, no Whop checkout)
  await sql`
    UPDATE marketplace_products
    SET whop_url = NULL,
        updated_at = NOW()
    WHERE id = 'prompt-vault';
  `;
  console.log("✅ Updated prompt-vault Whop URL to null");

  // 3. acc-yt-monetized -> null (Inquiry only, no direct Whop checkout)
  await sql`
    UPDATE marketplace_products
    SET whop_url = NULL,
        updated_at = NOW()
    WHERE id = 'acc-yt-monetized';
  `;
  console.log("✅ Updated acc-yt-monetized Whop URL to null");

  // 4. acc-tt-monetized -> null (Inquiry only, no direct Whop checkout)
  await sql`
    UPDATE marketplace_products
    SET whop_url = NULL,
        updated_at = NOW()
    WHERE id = 'acc-tt-monetized';
  `;
  console.log("✅ Updated acc-tt-monetized Whop URL to null");

  // Verify all 19 products in DB
  const rows = await sql`
    SELECT id, name_en, type, category, price_usd, whop_url 
    FROM marketplace_products 
    ORDER BY id;
  `;

  console.log("\n=== Verified Neon DB marketplace_products rows ===");
  for (const r of rows) {
    console.log(`${r.id.padEnd(24)} | $${String(r.price_usd).padEnd(4)} | Whop: ${r.whop_url || 'NULL (Direct/Inquiry/Waitlist)'}`);
  }
}

run().catch(console.error);
