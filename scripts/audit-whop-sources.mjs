import fs from 'node:fs';

const catalogFile = 'lib/marketplace-catalog.mjs';
const jsFile = 'assets/js/marketplace.js';
const htmlFile = 'marketplace/index.html';
const initDbFile = 'scripts/init_admin_v2_db.mjs';

console.log('=== Checking files ===');
for (const f of [catalogFile, jsFile, htmlFile, initDbFile]) {
  if (fs.existsSync(f)) {
    console.log(`Found ${f}`);
  } else {
    console.log(`MISSING ${f}`);
  }
}

const html = fs.readFileSync(htmlFile, 'utf8');
const js = fs.readFileSync(jsFile, 'utf8');
const initDb = fs.readFileSync(initDbFile, 'utf8');

console.log('\n--- Whop links in marketplace/index.html ---');
const htmlMatches = html.match(/https?:\/\/[^\s"'`<>]+whop[^\s"'`<>]+/g) || [];
for (const u of new Set(htmlMatches)) {
  console.log(u);
}

console.log('\n--- Whop links in assets/js/marketplace.js ---');
const jsMatches = js.match(/https?:\/\/[^\s"'`<>]+whop[^\s"'`<>]+/g) || [];
for (const u of new Set(jsMatches)) {
  console.log(u);
}

console.log('\n--- Whop links in scripts/init_admin_v2_db.mjs ---');
const dbMatches = initDb.match(/https?:\/\/[^\s"'`<>]+whop[^\s"'`<>]+/g) || [];
for (const u of new Set(dbMatches)) {
  console.log(u);
}
