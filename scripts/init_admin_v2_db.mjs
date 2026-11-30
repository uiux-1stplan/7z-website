import { neon } from "@neondatabase/serverless";
import fs from "node:fs";
import { MARKETPLACE_PRODUCTS } from "../lib/marketplace-catalog.mjs";

const envText = fs.readFileSync(".env.local", "utf8");
const match = envText.match(/DATABASE_URL=["']?([^"'\r\n]+)/);
if (!match) {
  console.error("No DATABASE_URL found");
  process.exit(1);
}
const sql = neon(match[1]);

async function migrate() {
  console.log("⚡ Initializing Neon PostgreSQL tables for Admin v2...");

  // 1. admin_audit_logs
  await sql`
    CREATE TABLE IF NOT EXISTS admin_audit_logs (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      actor_id TEXT NOT NULL,
      action TEXT NOT NULL,
      target_table TEXT NOT NULL,
      target_id TEXT,
      before_json JSONB,
      after_json JSONB,
      ip_address TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await sql`CREATE INDEX IF NOT EXISTS idx_admin_audit_logs_created ON admin_audit_logs(created_at DESC);`;
  console.log("✅ admin_audit_logs table ensured");

  // 2. marketplace_products
  await sql`
    CREATE TABLE IF NOT EXISTS marketplace_products (
      id TEXT PRIMARY KEY,
      aliases JSONB DEFAULT '[]'::jsonb,
      category TEXT NOT NULL,
      type TEXT NOT NULL,
      price_usd NUMERIC(10,2) NOT NULL DEFAULT 0,
      original_price_usd NUMERIC(10,2),
      capacity INT DEFAULT 500,
      name_en TEXT NOT NULL,
      name_ar TEXT NOT NULL,
      delivery_note_en TEXT,
      delivery_note_ar TEXT,
      whop_url TEXT,
      detail_url TEXT,
      billing_cycle TEXT,
      is_active BOOLEAN NOT NULL DEFAULT TRUE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  console.log("✅ marketplace_products table ensured");

  // Seed / sync 18 catalog products (excluding acc-mass-dist)
  for (const [id, prod] of Object.entries(MARKETPLACE_PRODUCTS)) {
    if (id === "acc-mass-dist") continue;
    await sql`
      INSERT INTO marketplace_products (
        id, aliases, category, type, price_usd, original_price_usd, capacity,
        name_en, name_ar, delivery_note_en, delivery_note_ar, whop_url, detail_url, billing_cycle, is_active
      ) VALUES (
        ${prod.id},
        ${JSON.stringify(prod.aliases || [])}::jsonb,
        ${prod.category || "academy"},
        ${prod.type || "course"},
        ${prod.priceUsd || 0},
        ${prod.originalPriceUsd || null},
        ${prod.capacity || 500},
        ${prod.nameEn},
        ${prod.nameAr},
        ${prod.deliveryNoteEn || null},
        ${prod.deliveryNoteAr || null},
        ${prod.whopUrl || null},
        ${prod.detailUrl || null},
        ${prod.billingCycle || null},
        TRUE
      )
      ON CONFLICT (id) DO UPDATE SET
        price_usd = EXCLUDED.price_usd,
        original_price_usd = EXCLUDED.original_price_usd,
        name_en = EXCLUDED.name_en,
        name_ar = EXCLUDED.name_ar,
        whop_url = EXCLUDED.whop_url,
        updated_at = NOW();
    `;
  }
  const countRes = await sql`SELECT COUNT(*) FROM marketplace_products;`;
  console.log(`✅ marketplace_products populated: ${countRes[0].count} active items`);

  // 3. client_projects
  await sql`
    CREATE TABLE IF NOT EXISTS client_projects (
      id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
      name TEXT NOT NULL,
      client_name TEXT NOT NULL,
      initiative_code TEXT,
      repo_url TEXT,
      domain_url TEXT,
      milestone_status TEXT NOT NULL DEFAULT 'IN_PROGRESS',
      contract_value_usd NUMERIC(10,2) DEFAULT 0,
      delivery_date DATE,
      notes TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  console.log("✅ client_projects table ensured");

  // Seed initial 5 client projects if empty
  const projectCount = await sql`SELECT COUNT(*) FROM client_projects;`;
  if (parseInt(projectCount[0].count) === 0) {
    const initialProjects = [
      { name: "SCMC Corporate Identity & Portal", client_name: "SCMC", initiative_code: "SCMC", domain_url: "https://scmc.jo", milestone_status: "DELIVERED" },
      { name: "Luna World Animated IP Series", client_name: "Yahya Al-Zoubi", initiative_code: "LUNA_WORLD", domain_url: "https://lunaworld.tv", milestone_status: "IN_PROGRESS" },
      { name: "Kids AI Cinematic & Education Course", client_name: "7Z Magic Internal", initiative_code: "KIDS_AI", domain_url: "https://7z-magic.com/marketplace", milestone_status: "PLANNING" },
      { name: "9:16 Viral Reels Production Engine", client_name: "Multi-Client", initiative_code: "9_16_REELS", domain_url: "https://7z-magic.com", milestone_status: "ACTIVE" },
      { name: "7Z Magic Master Corporate Profile", client_name: "7Z Magic Executive", initiative_code: "CORP_PROFILE", domain_url: "https://7z-magic.com", milestone_status: "FINAL_REVIEW" }
    ];
    for (const p of initialProjects) {
      await sql`
        INSERT INTO client_projects (name, client_name, initiative_code, domain_url, milestone_status)
        VALUES (${p.name}, ${p.client_name}, ${p.initiative_code}, ${p.domain_url}, ${p.milestone_status});
      `;
    }
    console.log("✅ Seeded initial client initiatives");
  }

  // 4. talent_partnerships extra columns
  await sql`
    CREATE TABLE IF NOT EXISTS talent_partnerships (
      id BIGSERIAL PRIMARY KEY,
      full_name TEXT NOT NULL,
      role TEXT NOT NULL,
      email TEXT NOT NULL,
      whatsapp TEXT NOT NULL,
      social_handle TEXT NOT NULL,
      promo_code TEXT NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'NEW_APPLICATION',
      ip_address TEXT DEFAULT '',
      user_agent TEXT DEFAULT '',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `;
  await sql`ALTER TABLE talent_partnerships ADD COLUMN IF NOT EXISTS commission_rate INT DEFAULT 20;`;
  await sql`ALTER TABLE talent_partnerships ADD COLUMN IF NOT EXISTS sales_count INT DEFAULT 0;`;
  await sql`ALTER TABLE talent_partnerships ADD COLUMN IF NOT EXISTS net_revenue_usd NUMERIC(10,2) DEFAULT 0;`;
  await sql`ALTER TABLE talent_partnerships ADD COLUMN IF NOT EXISTS total_payout_usd NUMERIC(10,2) DEFAULT 0;`;
  console.log("✅ talent_partnerships table ensured & extended");

  console.log("🎉 All Admin v2 Neon PostgreSQL schemas ready!");
}

migrate().catch(err => {
  console.error("Migration error:", err);
  process.exit(1);
});
