# 7Z Magic & 7Z Nexus — Project Guardrails (Source of Truth: `main`)

1. **Active Codebase Only**: Work strictly on `git` branch `main` in `D:\7Z-Magic\7Z-Magic Website`. NEVER read from, revert to, or modify `_CLEAN_BASELINES`, `_SAFE_BACKUPS`, `7Z-Magic-Website_MASTER`, or `7Z_Digital_Marketplace`.
2. **Dual-Mirror Sync**: Keep `public/` mirrors in sync whenever editing `assets/`, `marketplace/`, `learn/`, `private-access/`, `talent-partnership/`, or root HTML/CSS/JS files.
3. **Vercel Hobby Limit**: Maximum **12** Serverless Functions across `api/` + `app/api/`. Reuse existing routes (`app/api/admin-v2/[module]/route.ts`, `app/api/marketplace/catalog/route.ts`, etc.).
4. **Strict CSP & Brand Palette**:
   - ZERO inline `style=""` or `onclick=""` attributes.
   - ZERO Gold (`#D4AF37`, `#FFD700`, `#FBBF24`, `amber-*`) and ZERO Pink (`#EC4899`, `pink-*`). Use Obsidian (`#090A0C`/`#0F172A`) + Tech Blue (`#2563EB`/`#38BDF8`).
   - Do NOT add `sha256-` hashes to `/admin` or `/checkout` CSP in `vercel.json` (breaks Next.js hydration, Clerk, and Whop).
5. **Mandatory Verification & Golden Sync Before Finishing**:
   - Run `node scripts/predeploy-audit.mjs` (must pass with `0` errors, `0` warnings).
   - Run `npm run build` (must exit `0`).
   - Commit & `git push origin main`, then ALWAYS run `node scripts/sync-golden-backup.mjs`.