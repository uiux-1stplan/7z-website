import os
import sys
import base64
import shutil
import pathlib
import subprocess
import fitz

WORKSPACE = r"D:\7Z-Magic\7Z-Magic Website"
LOGO_PATH = os.path.join(WORKSPACE, "assets", "7Z-LogoT(3).png")
OUTPUT_PDF_ASSETS = os.path.join(WORKSPACE, "assets", "downloads", "7Z-Magic-Influencer-Partnership-Deck.pdf")
OUTPUT_PDF_PUBLIC = os.path.join(WORKSPACE, "public", "assets", "downloads", "7Z-Magic-Influencer-Partnership-Deck.pdf")
TEMP_HTML = os.path.join(WORKSPACE, "temp_influencer_deck.html")
CHROME_PATH = r"C:\Program Files\Google\Chrome\Application\chrome.exe"

print("[1/5] Reading and encoding 7Z logo...")
if not os.path.exists(LOGO_PATH):
    raise FileNotFoundError(f"Logo not found at {LOGO_PATH}")

with open(LOGO_PATH, "rb") as f:
    logo_b64 = base64.b64encode(f.read()).decode("utf-8")
logo_data_uri = f"data:image/png;base64,{logo_b64}"

print("[2/5] Synthesizing 5-page cinematic dark-luxury HTML deck (Refined Luxury Keynote Edition)...")

html_content = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>7Z Magic - Influencer & Talent Partnership Deck</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;500;600;700;800;900&family=Space+Grotesk:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600;700;800&display=swap');

@page {{
  size: 297mm 210mm;
  margin: 0;
}}

* {{
  margin: 0;
  padding: 0;
  box-sizing: border-box;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}}

body {{
  background-color: #06070A;
  color: #F8FAFC;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  margin: 0;
  padding: 0;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}}

.page {{
  width: 297mm;
  height: 210mm;
  max-width: 297mm;
  max-height: 210mm;
  page-break-after: always;
  break-after: page;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
  background-color: #06070A;
  display: flex;
  flex-direction: column;
  padding: 12mm 16mm 10mm 16mm;
}}

/* Ambient Background Lights & Technical Grid */
.ambient-bg {{
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  background: 
    radial-gradient(circle at 88% 12%, rgba(212, 175, 55, 0.1) 0%, transparent 48%),
    radial-gradient(circle at 12% 88%, rgba(56, 189, 248, 0.08) 0%, transparent 45%),
    radial-gradient(circle at 50% 45%, rgba(14, 18, 27, 0.65) 0%, transparent 72%);
}}

.tech-grid {{
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 0;
  opacity: 0.18;
  background-size: 32px 32px;
  background-image: 
    linear-gradient(to right, rgba(255, 255, 255, 0.04) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(255, 255, 255, 0.04) 1px, transparent 1px);
}}

.page-content {{
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  height: 100%;
  justify-content: space-between;
}}

/* Top Navigation / Running Header */
.deck-header {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(212, 175, 55, 0.22);
  padding-bottom: 8px;
}}

.header-brand {{
  display: flex;
  align-items: center;
  gap: 12px;
}}

.header-logo {{
  height: 30px;
  width: auto;
  filter: drop-shadow(0 0 10px rgba(212, 175, 55, 0.5));
}}

.header-brand-text {{
  display: flex;
  flex-direction: column;
}}

.header-brand-title {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13.5px;
  font-weight: 800;
  letter-spacing: 2px;
  color: #FFFFFF;
}}

.header-brand-sub {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  letter-spacing: 1.5px;
  color: #D4AF37;
  text-transform: uppercase;
}}

.header-context {{
  display: flex;
  align-items: center;
  gap: 14px;
}}

.header-badge {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 1.2px;
  padding: 3.5px 11px;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.35);
  color: #F8E298;
}}

.header-meta {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  color: #94A3B8;
  letter-spacing: 1px;
}}

/* Running Footer */
.deck-footer {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 8px;
}}

.footer-left {{
  display: flex;
  align-items: center;
  gap: 14px;
}}

.footer-link {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 600;
  color: #38BDF8;
  text-decoration: none;
  letter-spacing: 0.5px;
}}

.footer-tag {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  color: #64748B;
  letter-spacing: 0.8px;
}}

.footer-right {{
  display: flex;
  align-items: center;
  gap: 10px;
}}

.footer-pagination {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 9px;
  font-weight: 800;
  letter-spacing: 1.5px;
  color: #D4AF37;
  padding: 2.5px 9px;
  background: rgba(212, 175, 55, 0.1);
  border: 1px solid rgba(212, 175, 55, 0.3);
  border-radius: 4px;
}}

/* Typography System */
.gold-gradient-text {{
  background: linear-gradient(135deg, #FFF3C4 0%, #D4AF37 50%, #997819 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}}

.cyan-gradient-text {{
  background: linear-gradient(135deg, #BAE6FD 0%, #38BDF8 60%, #0284C7 100%);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
}}

.section-tag {{
  display: inline-flex;
  align-items: center;
  gap: 7px;
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 2px;
  text-transform: uppercase;
  color: #D4AF37;
  margin-bottom: 4px;
}}

.section-tag::before {{
  content: "";
  display: inline-block;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #D4AF37;
  box-shadow: 0 0 8px #D4AF37;
}}

.section-heading {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 24px;
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.4px;
  color: #FFFFFF;
  margin-bottom: 6px;
}}

.section-lead {{
  font-size: 11px;
  line-height: 1.48;
  color: #94A3B8;
  max-width: 960px;
  margin-bottom: 14px;
}}

/* Glass Cards System */
.glass-panel {{
  background: rgba(14, 18, 27, 0.82);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(212, 175, 55, 0.22);
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
}}

.glass-panel::before {{
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(212, 175, 55, 0.65) 50%, transparent 100%);
}}

.glass-panel-cyan {{
  background: rgba(14, 21, 33, 0.85);
  backdrop-filter: blur(16px);
  border: 1px solid rgba(56, 189, 248, 0.28);
  border-radius: 12px;
  position: relative;
  overflow: hidden;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.35);
}}

.glass-panel-cyan::before {{
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 1px;
  background: linear-gradient(90deg, transparent 0%, rgba(56, 189, 248, 0.75) 50%, transparent 100%);
}}

/* ==================== PAGE 1: COVER ==================== */
.cover-wrapper {{
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  height: 100%;
}}

.cover-top-bar {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-bottom: 1px solid rgba(212, 175, 55, 0.25);
  padding-bottom: 12px;
}}

.cover-logo-lockup {{
  display: flex;
  align-items: center;
  gap: 16px;
}}

.cover-logo-img {{
  height: 54px;
  width: auto;
  filter: drop-shadow(0 0 18px rgba(212, 175, 55, 0.6));
}}

.cover-logo-text {{
  display: flex;
  flex-direction: column;
}}

.cover-logo-text-main {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 21px;
  font-weight: 900;
  letter-spacing: 3px;
  color: #FFFFFF;
}}

.cover-logo-text-sub {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  letter-spacing: 2px;
  color: #D4AF37;
  text-transform: uppercase;
}}

.cover-classified {{
  text-align: right;
}}

.cover-status-badge {{
  display: inline-block;
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 1.5px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.4);
  color: #F8E298;
  margin-bottom: 4px;
}}

.cover-version {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  color: #64748B;
  letter-spacing: 1px;
}}

.cover-hero {{
  margin: 14px 0 18px 0;
}}

.cover-pretitle {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 3px;
  color: #38BDF8;
  text-transform: uppercase;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 10px;
}}

.cover-pretitle::after {{
  content: "";
  flex: 1;
  max-width: 140px;
  height: 1px;
  background: linear-gradient(90deg, #38BDF8, transparent);
}}

.cover-maintitle {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 40px;
  font-weight: 900;
  line-height: 1.04;
  letter-spacing: -0.6px;
  color: #FFFFFF;
  margin-bottom: 12px;
}}

.cover-subtitle {{
  font-size: 13px;
  line-height: 1.5;
  color: #CBD5E1;
  max-width: 850px;
  margin-bottom: 20px;
}}

.cover-highlights-grid {{
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}}

.cover-highlight-card {{
  padding: 16px 20px;
  border-radius: 12px;
  background: rgba(14, 18, 27, 0.88);
  border: 1px solid rgba(212, 175, 55, 0.3);
  box-shadow: 0 10px 28px rgba(0, 0, 0, 0.45);
}}

.cover-highlight-metric {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 30px;
  font-weight: 800;
  line-height: 1;
  margin-bottom: 5px;
}}

.cover-highlight-label {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 3px;
}}

.cover-highlight-desc {{
  font-size: 10px;
  color: #94A3B8;
  line-height: 1.4;
}}

.cover-footer-meta {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding-top: 10px;
}}

.cover-url-pill {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 9.5px;
  font-weight: 600;
  color: #38BDF8;
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.25);
  padding: 4px 12px;
  border-radius: 999px;
  text-decoration: none;
}}

/* ==================== PAGE 2: WHO WE ARE ==================== */
.pillars-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  margin-bottom: 14px;
}}

.pillar-card {{
  padding: 16px 18px;
}}

.pillar-header {{
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 7px;
}}

.pillar-icon-box {{
  width: 30px;
  height: 30px;
  border-radius: 8px;
  background: rgba(212, 175, 55, 0.12);
  border: 1px solid rgba(212, 175, 55, 0.35);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #D4AF37;
  font-size: 12px;
  font-weight: 800;
  font-family: 'JetBrains Mono', monospace;
}}

.pillar-title {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  color: #FFFFFF;
}}

.pillar-desc {{
  font-size: 10.5px;
  line-height: 1.48;
  color: #94A3B8;
  margin-bottom: 8px;
}}

.pillar-tags {{
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
}}

.pillar-tag-badge {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  color: #CBD5E1;
  background: rgba(255, 255, 255, 0.06);
  padding: 2px 7px;
  border-radius: 4px;
  border: 1px solid rgba(255, 255, 255, 0.08);
}}

.authority-strip {{
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 14px;
  margin-bottom: 14px;
}}

.stat-box {{
  padding: 13px 16px;
  text-align: center;
  background: rgba(14, 21, 33, 0.75);
  border: 1px solid rgba(56, 189, 248, 0.22);
  border-radius: 10px;
}}

.stat-number {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 23px;
  font-weight: 800;
  line-height: 1.1;
  color: #38BDF8;
  margin-bottom: 3px;
}}

.stat-label {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #E2E8F0;
  text-transform: uppercase;
}}

/* ==================== PAGE 3: WHAT YOUR AUDIENCE GETS ==================== */
.catalog-grid {{
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
  margin-bottom: 14px;
}}

.catalog-card {{
  padding: 15px 18px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.catalog-top {{
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 5px;
}}

.catalog-badges {{
  display: flex;
  align-items: center;
  gap: 6px;
}}

.cat-badge {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  font-weight: 700;
  letter-spacing: 0.8px;
  padding: 2.5px 8px;
  border-radius: 4px;
  text-transform: uppercase;
}}

.cat-badge-gold {{
  background: rgba(212, 175, 55, 0.16);
  border: 1px solid rgba(212, 175, 55, 0.45);
  color: #F8E298;
}}

.cat-badge-cyan {{
  background: rgba(56, 189, 248, 0.14);
  border: 1px solid rgba(56, 189, 248, 0.4);
  color: #BAE6FD;
}}

.cat-badge-purple {{
  background: rgba(168, 85, 247, 0.16);
  border: 1px solid rgba(168, 85, 247, 0.45);
  color: #E9D5FF;
}}

.catalog-price {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 16px;
  font-weight: 800;
  color: #10B981;
}}

.catalog-title {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 4px;
}}

.catalog-desc {{
  font-size: 10px;
  line-height: 1.45;
  color: #94A3B8;
  margin-bottom: 8px;
}}

.catalog-bullets {{
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}}

.catalog-pill {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8px;
  color: #CBD5E1;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  padding: 3px 7px;
  border-radius: 4px;
}}

.conversion-strip {{
  background: rgba(14, 18, 27, 0.7);
  border: 1px solid rgba(212, 175, 55, 0.22);
  border-radius: 10px;
  padding: 10px 18px;
  display: flex;
  align-items: center;
  justify-content: space-around;
  margin-bottom: 12px;
}}

.conv-item {{
  display: flex;
  align-items: center;
  gap: 8px;
}}

.conv-icon {{
  color: #D4AF37;
  font-size: 13px;
  font-weight: 800;
}}

.conv-text {{
  font-size: 10px;
  color: #E2E8F0;
}}

.conv-text strong {{
  color: #FFFFFF;
}}

/* ==================== PAGE 4: THE PARTNERSHIP OFFER ==================== */
.offer-triplet {{
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 14px;
}}

.offer-card {{
  padding: 15px 18px;
}}

.offer-metric {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 28px;
  font-weight: 800;
  line-height: 1.05;
  margin-bottom: 5px;
}}

.offer-title {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13px;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 4px;
}}

.offer-desc {{
  font-size: 9.5px;
  line-height: 1.45;
  color: #94A3B8;
}}

.table-wrapper {{
  border-radius: 10px;
  overflow: hidden;
  border: 1px solid rgba(212, 175, 55, 0.28);
  margin-bottom: 12px;
}}

.earnings-table {{
  width: 100%;
  border-collapse: collapse;
  font-size: 10px;
}}

.earnings-table th {{
  background: rgba(212, 175, 55, 0.14);
  color: #F8E298;
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 1px;
  text-transform: uppercase;
  padding: 9px 12px;
  text-align: left;
  border-bottom: 1px solid rgba(212, 175, 55, 0.28);
}}

.earnings-table td {{
  padding: 8.5px 12px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.05);
  color: #E2E8F0;
  background: rgba(14, 18, 27, 0.88);
}}

.earnings-table tr:last-child td {{
  border-bottom: none;
}}

.tier-name {{
  font-weight: 700;
  color: #FFFFFF;
  font-family: 'Space Grotesk', sans-serif;
}}

.payout-high {{
  font-family: 'Space Grotesk', sans-serif;
  font-weight: 800;
  font-size: 12px;
  color: #34D399;
}}

.partner-growth-callout {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 9px 16px;
  background: rgba(56, 189, 248, 0.08);
  border: 1px solid rgba(56, 189, 248, 0.25);
  border-radius: 8px;
  margin-bottom: 10px;
}}

.callout-text {{
  font-size: 9.5px;
  color: #BAE6FD;
  line-height: 1.4;
}}

/* ==================== PAGE 5: HOW IT WORKS & NEXT STEPS ==================== */
.steps-grid {{
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 14px;
  margin-bottom: 16px;
}}

.step-card {{
  padding: 16px 16px;
  position: relative;
}}

.step-num {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 10.5px;
  font-weight: 800;
  color: #D4AF37;
  letter-spacing: 1.5px;
  margin-bottom: 5px;
}}

.step-title {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 13.5px;
  font-weight: 700;
  color: #FFFFFF;
  margin-bottom: 6px;
}}

.step-desc {{
  font-size: 10px;
  line-height: 1.48;
  color: #94A3B8;
}}

.contact-bento {{
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 14px;
  margin-bottom: 12px;
}}

.contact-left {{
  padding: 16px 20px;
}}

.contact-right {{
  padding: 16px 20px;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
}}

.cta-header {{
  font-family: 'Space Grotesk', sans-serif;
  font-size: 15px;
  font-weight: 800;
  color: #FFFFFF;
  margin-bottom: 9px;
}}

.contact-row {{
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 0;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  font-size: 9.5px;
}}

.contact-row:last-child {{
  border-bottom: none;
}}

.contact-label {{
  font-family: 'JetBrains Mono', monospace;
  color: #94A3B8;
  letter-spacing: 0.5px;
}}

.contact-value {{
  font-family: 'JetBrains Mono', monospace;
  font-weight: 600;
  color: #38BDF8;
}}

.seal-badge {{
  display: flex;
  align-items: center;
  gap: 12px;
  background: rgba(212, 175, 55, 0.08);
  border: 1px solid rgba(212, 175, 55, 0.35);
  padding: 10px 14px;
  border-radius: 8px;
}}

.seal-icon {{
  font-size: 20px;
  color: #D4AF37;
}}

.seal-text {{
  font-family: 'JetBrains Mono', monospace;
  font-size: 8.5px;
  color: #F8E298;
  line-height: 1.35;
}}
</style>
</head>
<body>

<!-- ==================== PAGE 1: COVER ==================== -->
<section class="page">
  <div class="ambient-bg"></div>
  <div class="tech-grid"></div>
  <div class="page-content cover-wrapper">
    
    <!-- Top Header -->
    <div class="cover-top-bar">
      <div class="cover-logo-lockup">
        <img src="{logo_data_uri}" alt="7Z Magic Logo" class="cover-logo-img">
        <div class="cover-logo-text">
          <span class="cover-logo-text-main">7Z MAGIC</span>
          <span class="cover-logo-text-sub">AI Cinema Studio & Digital Academy</span>
        </div>
      </div>
      <div class="cover-classified">
        <div class="cover-status-badge">EXECUTIVE TALENT BRIEFING // 2026</div>
        <div class="cover-version">CONFIDENTIAL &bull; GLOBAL AFFILIATE PARTNERSHIP</div>
      </div>
    </div>

    <!-- Hero Content -->
    <div class="cover-hero">
      <div class="cover-pretitle">Official Creator & Talent Partnership Deck</div>
      <h1 class="cover-maintitle">
        MONETIZE YOUR INFLUENCE WITH<br>
        <span class="gold-gradient-text">HIGH-CONVERTING AI CINEMA</span><br>
        & DIGITAL PRODUCTION VAULTS
      </h1>
      <p class="cover-subtitle">
        A premier commercial partnership engineered for top-tier creators, media personalities, talent managers, and tech educators. Empower your community with Hollywood-grade AI filmmaking masterclasses and production-grade tools while securing a guaranteed 20% net partner commission on every sale.
      </p>

      <!-- 3 Key Value Proposition Cards -->
      <div class="cover-highlights-grid">
        <div class="cover-highlight-card">
          <div class="cover-highlight-metric gold-gradient-text">20%</div>
          <div class="cover-highlight-label">Net Partner Commission</div>
          <div class="cover-highlight-desc">Direct revenue share on every sale via your custom link or code with automated monthly payouts.</div>
        </div>
        <div class="cover-highlight-card">
          <div class="cover-highlight-metric cyan-gradient-text">15%</div>
          <div class="cover-highlight-label">VIP Audience Discount</div>
          <div class="cover-highlight-desc">Branded vanity discount code under your name to deliver immediate checkout urgency and higher conversions.</div>
        </div>
        <div class="cover-highlight-card">
          <div class="cover-highlight-metric" style="color:#34D399;">100%</div>
          <div class="cover-highlight-label">Free VIP Access & Media Kit</div>
          <div class="cover-highlight-desc">Complimentary lifetime access to all masterclasses and prompt vaults + plug-and-play 4K video promotional kit.</div>
        </div>
      </div>
    </div>

    <!-- Cover Footer -->
    <div class="cover-footer-meta">
      <div style="display:flex; align-items:center; gap:12px;">
        <a href="https://7z-magic.com/" class="cover-url-pill">Official Portal: 7z-magic.com &nearr;</a>
        <a href="https://7z-magic.com/marketplace/" class="cover-url-pill">Marketplace: 7z-magic.com/marketplace &nearr;</a>
      </div>
      <div class="footer-tag">LAUNCH IN UNDER 24 HOURS &bull; ZERO-FRICTION SETUP</div>
      <div class="footer-pagination">PAGE 01 // 05</div>
    </div>

  </div>
</section>

<!-- ==================== PAGE 2: WHO WE ARE ==================== -->
<section class="page">
  <div class="ambient-bg"></div>
  <div class="tech-grid"></div>
  <div class="page-content">
    
    <!-- Header -->
    <div class="deck-header">
      <div class="header-brand">
        <img src="{logo_data_uri}" alt="7Z Logo" class="header-logo">
        <div class="header-brand-text">
          <span class="header-brand-title">7Z MAGIC</span>
          <span class="header-brand-sub">Creator & Talent Deck</span>
        </div>
      </div>
      <div class="header-context">
        <span class="header-badge">SECTION 01 // STUDIO & ACADEMY</span>
        <span class="header-meta">GLOBAL ECOSYSTEM</span>
      </div>
    </div>

    <!-- Main Section Content -->
    <div>
      <div class="section-tag">Enterprise Profile & Creative Architecture</div>
      <h2 class="section-heading">Where Cinematic Vision Converges With Generative AI</h2>
      <p class="section-lead">
        <strong>7Z Magic</strong> (7z-magic.com) operates as an elite hybrid creative technology studio, enterprise AI lab, and digital academy. We replace friction-heavy legacy production pipelines with next-generation artificial intelligence—producing high-end commercial campaigns, virtual film sets, and empowering over 10,000+ visual storytellers, filmmakers, and digital agencies across the globe.
      </p>

      <!-- 4 Core Pillars Grid -->
      <div class="pillars-grid">
        <div class="glass-panel pillar-card">
          <div class="pillar-header">
            <div class="pillar-icon-box">01</div>
            <div class="pillar-title">Virtual Production & AI Filmmaking</div>
          </div>
          <div class="pillar-desc">
            Pioneering cinematic storytelling using Runway Gen-3, Kling, Midjourney v6, and custom LoRA models with industry-standard ACEScc color grading and multi-shot character consistency.
          </div>
          <div class="pillar-tags">
            <span class="pillar-tag-badge">Runway Gen-3</span>
            <span class="pillar-tag-badge">Kling AI</span>
            <span class="pillar-tag-badge">ACEScc Color Science</span>
          </div>
        </div>

        <div class="glass-panel pillar-card">
          <div class="pillar-header">
            <div class="pillar-icon-box" style="border-color:rgba(56,189,248,0.4); color:#38BDF8;">02</div>
            <div class="pillar-title">High-Converting Digital Academy</div>
          </div>
          <div class="pillar-desc">
            Structured, outcome-driven masterclasses built for creators, video editors, and professionals. Real-world commercial workflows, comprehensive video lectures, and complete prompt field manuals.
          </div>
          <div class="pillar-tags">
            <span class="pillar-tag-badge">1.4 GB Offline Packages</span>
            <span class="pillar-tag-badge">8 HD Lectures</span>
            <span class="pillar-tag-badge">Zero Subscription Traps</span>
          </div>
        </div>

        <div class="glass-panel pillar-card">
          <div class="pillar-header">
            <div class="pillar-icon-box" style="border-color:rgba(168,85,247,0.4); color:#C084FC;">03</div>
            <div class="pillar-title">5,000+ Production Prompt Vaults</div>
          </div>
          <div class="pillar-desc">
            Proprietary prompt engineering architectures tested across thousands of commercial renders. Cinematic camera angles, cinematic lighting setups, lens optics, and spatial compositions.
          </div>
          <div class="pillar-tags">
            <span class="pillar-tag-badge">Midjourney v6</span>
            <span class="pillar-tag-badge">Optics & Lenses</span>
            <span class="pillar-tag-badge">Lighting Bibles</span>
          </div>
        </div>

        <div class="glass-panel pillar-card">
          <div class="pillar-header">
            <div class="pillar-icon-box" style="border-color:rgba(16,185,129,0.4); color:#34D399;">04</div>
            <div class="pillar-title">Enterprise Infrastructure & Global Reach</div>
          </div>
          <div class="pillar-desc">
            Frictionless multi-currency Stripe checkout (USD, SAR, AED, EUR, JOD), instant automated delivery, 100% commercial usage licenses, and world-class 24/7 student support.
          </div>
          <div class="pillar-tags">
            <span class="pillar-tag-badge">Global Stripe Gateway</span>
            <span class="pillar-tag-badge">Commercial Rights</span>
            <span class="pillar-tag-badge">Instant Web Delivery</span>
          </div>
        </div>
      </div>

      <!-- Authority Metrics -->
      <div class="authority-strip">
        <div class="stat-box">
          <div class="stat-number">1.4 GB+</div>
          <div class="stat-label">Offline Masterclass Assets</div>
        </div>
        <div class="stat-box">
          <div class="stat-number" style="color:#D4AF37;">5,000+</div>
          <div class="stat-label">Cinematic Prompt Systems</div>
        </div>
        <div class="stat-box">
          <div class="stat-number" style="color:#34D399;">4.9 / 5.0</div>
          <div class="stat-label">Student Satisfaction Rate</div>
        </div>
        <div class="stat-box">
          <div class="stat-number" style="color:#F43F5E;">&lt; 0.5%</div>
          <div class="stat-label">Industry-Low Refund Rate</div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="deck-footer">
      <div class="footer-left">
        <a href="https://7z-magic.com/" class="footer-link">https://7z-magic.com/</a>
        <span class="footer-tag">&bull;</span>
        <span class="footer-tag">PROPRIETARY ACADEMY INFRASTRUCTURE</span>
      </div>
      <div class="footer-right">
        <span class="footer-tag">CONFIDENTIAL TALENT BRIEF</span>
        <span class="footer-pagination">PAGE 02 // 05</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== PAGE 3: WHAT YOUR AUDIENCE GETS ==================== -->
<section class="page">
  <div class="ambient-bg"></div>
  <div class="tech-grid"></div>
  <div class="page-content">
    
    <!-- Header -->
    <div class="deck-header">
      <div class="header-brand">
        <img src="{logo_data_uri}" alt="7Z Logo" class="header-logo">
        <div class="header-brand-text">
          <span class="header-brand-title">7Z MAGIC</span>
          <span class="header-brand-sub">Creator & Talent Deck</span>
        </div>
      </div>
      <div class="header-context">
        <span class="header-badge">SECTION 02 // MARKETPLACE SUITE</span>
        <span class="header-meta">HIGH-CONVERTING PRODUCTS</span>
      </div>
    </div>

    <!-- Main Section Content -->
    <div>
      <div class="section-tag">Store Catalog & Curated Curriculum</div>
      <h2 class="section-heading">High-Demand Masterclasses Your Audience Is Eager to Buy</h2>
      <p class="section-lead">
        Hosted at <strong>7z-magic.com/marketplace</strong>, each product is optimized for viral social appeal, instant checkout conversion, and transformative student outcomes. No complex setups—just plug-and-play visual empowerment.
      </p>

      <!-- 4 Bento Catalog Cards -->
      <div class="catalog-grid">
        
        <!-- Product 1 -->
        <div class="glass-panel catalog-card">
          <div>
            <div class="catalog-top">
              <div class="catalog-badges">
                <span class="cat-badge cat-badge-gold">Cinema Masterclass</span>
                <span class="cat-badge cat-badge-cyan">ACEScc 4K</span>
              </div>
              <div class="catalog-price">$199 Tuition</div>
            </div>
            <div class="catalog-title">AI Cinema & Filmmaking Masterclass</div>
            <div class="catalog-desc">
              Master virtual camera direction, consistent multi-shot characters, cinematic lighting orchestration, and ACEScc color science using Runway Gen-3, Kling, and Midjourney.
            </div>
          </div>
          <div class="catalog-bullets">
            <span class="catalog-pill">Virtual Cinematography</span>
            <span class="catalog-pill">Character Consistency</span>
            <span class="catalog-pill">Hollywood VFX</span>
          </div>
        </div>

        <!-- Product 2 -->
        <div class="glass-panel catalog-card" style="border-color:rgba(16,185,129,0.35);">
          <div>
            <div class="catalog-top">
              <div class="catalog-badges">
                <span class="cat-badge" style="background:rgba(16,185,129,0.15); border:1px solid rgba(16,185,129,0.4); color:#34D399;">1.4 GB Offline Pack</span>
                <span class="cat-badge cat-badge-gold">72% Off Launch</span>
              </div>
              <div class="catalog-price" style="color:#34D399;">$35 <span style="font-size:10px; text-decoration:line-through; color:#64748B;">$125</span></div>
            </div>
            <div class="catalog-title">AI Foundations & Complete Masterclass Bundle</div>
            <div class="catalog-desc">
              Complete offline package: 8 HD video lectures covering prompt engineering, camera dynamics, voice cloning, plus 7 executive PDF field manuals and practice bibles.
            </div>
          </div>
          <div class="catalog-bullets">
            <span class="catalog-pill">8 Video Lectures</span>
            <span class="catalog-pill">7 Field Manuals</span>
            <span class="catalog-pill">Impulse-Buy Price Point</span>
          </div>
        </div>

        <!-- Product 3 -->
        <div class="glass-panel catalog-card">
          <div>
            <div class="catalog-top">
              <div class="catalog-badges">
                <span class="cat-badge cat-badge-cyan">Architecture 3D</span>
                <span class="cat-badge cat-badge-gold">Enterprise Tier</span>
              </div>
              <div class="catalog-price">$149 Tuition</div>
            </div>
            <div class="catalog-title">AI for Architects & Engineers Masterclass</div>
            <div class="catalog-desc">
              Generate architectural schemes, render photorealistic 3D perspectives in 10 seconds, and fine-tune proprietary LoRA styles tailored to your firm's signature aesthetic.
            </div>
          </div>
          <div class="catalog-bullets">
            <span class="catalog-pill">Photorealistic 3D Renders</span>
            <span class="catalog-pill">Custom LoRA Fine-Tuning</span>
            <span class="catalog-pill">High-Ticket Niche</span>
          </div>
        </div>

        <!-- Product 4 -->
        <div class="glass-panel catalog-card">
          <div>
            <div class="catalog-top">
              <div class="catalog-badges">
                <span class="cat-badge cat-badge-purple">Digital Vault</span>
                <span class="cat-badge cat-badge-gold">Instant Download</span>
              </div>
              <div class="catalog-price">$25 &ndash; $39</div>
            </div>
            <div class="catalog-title">The 7Z Digital Vault (5-Handbook Suite & Skill Packs)</div>
            <div class="catalog-desc">
              Seven Z Studio's official prompt bibles: 5,000+ production prompts, AI cinema workflows, autonomous agent blueprints, and Claude Code & Cursor automation packages.
            </div>
          </div>
          <div class="catalog-bullets">
            <span class="catalog-pill">5,000+ Prompts</span>
            <span class="catalog-pill">Ready-to-Install Skills</span>
            <span class="catalog-pill">High-Volume Add-On</span>
          </div>
        </div>

      </div>

      <!-- Conversion Advantages Strip -->
      <div class="conversion-strip">
        <div class="conv-item">
          <span class="conv-icon">&check;</span>
          <span class="conv-text"><strong>Instant Automated Delivery:</strong> Zero customer friction, zero shipping delays.</span>
        </div>
        <div class="conv-item">
          <span class="conv-icon">&check;</span>
          <span class="conv-text"><strong>Universal Commercial License:</strong> Buyers can monetize all creations freely.</span>
        </div>
        <div class="conv-item">
          <span class="conv-icon">&check;</span>
          <span class="conv-text"><strong>Multi-Currency Checkout:</strong> Optimized Stripe payment gateway with localized pricing.</span>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="deck-footer">
      <div class="footer-left">
        <a href="https://7z-magic.com/marketplace/" class="footer-link">https://7z-magic.com/marketplace/</a>
        <span class="footer-tag">&bull;</span>
        <span class="footer-tag">VERIFIED HIGH-CONVERSION DIGITAL PRODUCTS</span>
      </div>
      <div class="footer-right">
        <span class="footer-tag">STUDIO & ACADEMY</span>
        <span class="footer-pagination">PAGE 03 // 05</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== PAGE 4: THE PARTNERSHIP OFFER ==================== -->
<section class="page">
  <div class="ambient-bg"></div>
  <div class="tech-grid"></div>
  <div class="page-content">
    
    <!-- Header -->
    <div class="deck-header">
      <div class="header-brand">
        <img src="{logo_data_uri}" alt="7Z Logo" class="header-logo">
        <div class="header-brand-text">
          <span class="header-brand-title">7Z MAGIC</span>
          <span class="header-brand-sub">Creator & Talent Deck</span>
        </div>
      </div>
      <div class="header-context">
        <span class="header-badge">SECTION 03 // COMMERCIAL TERMS</span>
        <span class="header-meta">REVENUE MODEL</span>
      </div>
    </div>

    <!-- Main Section Content -->
    <div>
      <div class="section-tag">High-Margin Revenue Architecture</div>
      <h2 class="section-heading">The Partnership Offer & Lucrative Revenue Model</h2>
      <p class="section-lead">
        We believe in aligning financial incentives with maximum transparency. Our 3-tiered partnership package gives you the highest commission splits in the generative AI education space, paired with exclusive privileges for your followers.
      </p>

      <!-- 3 Core Offer Pillars -->
      <div class="offer-triplet">
        <div class="glass-panel offer-card">
          <div class="offer-metric gold-gradient-text">20%</div>
          <div class="offer-title">Direct Partner Commission</div>
          <div class="offer-desc">
            Earn a clean, net 20% commission on every transaction generated via your tracking link or vanity promo code. Automated tracking via your private partner dashboard with zero deduction surprises.
          </div>
        </div>

        <div class="glass-panel offer-card">
          <div class="offer-metric cyan-gradient-text">15%</div>
          <div class="offer-title">VIP Audience Discount Code</div>
          <div class="offer-desc">
            A personalized, custom coupon code branded in your name (e.g. <code>VIP-NAME15</code>) that gives your followers an instant 15% discount at checkout—maximizing conversion velocity.
          </div>
        </div>

        <div class="glass-panel offer-card" style="border-color:rgba(16,185,129,0.35);">
          <div class="offer-metric" style="color:#34D399;">100%</div>
          <div class="offer-title">Free Full Access & Media Kit</div>
          <div class="offer-desc">
            Complimentary lifetime access to all courses, prompt vaults, and upcoming masterclasses for authentic reviews, plus turnkey 4K trailers, b-roll snippets, and high-converting swipe copy.
          </div>
        </div>
      </div>

      <!-- Projected Earnings Breakdown Table -->
      <div class="table-wrapper">
        <table class="earnings-table">
          <thead>
            <tr>
              <th>Campaign Tier</th>
              <th>Estimated Sales Volume</th>
              <th>Avg. Cart Value</th>
              <th>Gross Revenue Generated</th>
              <th>Audience 15% Savings</th>
              <th>Creator Net Commission (20%)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><span class="tier-name">Tier 1: Kickoff Campaign</span></td>
              <td><strong>50 Enrollments</strong></td>
              <td>$125.00</td>
              <td>$6,250.00</td>
              <td>-$937.50</td>
              <td><span class="payout-high">$1,062.50 USD</span></td>
            </tr>
            <tr>
              <td><span class="tier-name">Tier 2: Engaged Creator</span></td>
              <td><strong>150 Enrollments</strong></td>
              <td>$149.00</td>
              <td>$22,350.00</td>
              <td>-$3,352.50</td>
              <td><span class="payout-high">$3,799.50 USD</span></td>
            </tr>
            <tr>
              <td><span class="tier-name">Tier 3: Power Launch / Hero</span></td>
              <td><strong>500 Enrollments</strong></td>
              <td>$175.00</td>
              <td>$87,500.00</td>
              <td>-$13,125.00</td>
              <td><span class="payout-high" style="font-size:12px;">$14,875.00 USD</span></td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Growth Accelerators Callout -->
      <div class="partner-growth-callout">
        <div class="callout-text">
          <strong>Scale Tier Bonus:</strong> Creators achieving 250+ sales qualify for co-branded masterclass editions, dedicated 7Z production support for their personal content, and elevated commission splits up to <strong>25%</strong>.
        </div>
        <div style="font-family:'JetBrains Mono',monospace; font-size:8.5px; font-weight:700; color:#38BDF8; white-space:nowrap;">
          AUTOMATED DIRECT PAYOUTS
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="deck-footer">
      <div class="footer-left">
        <a href="https://7z-magic.com/" class="footer-link">https://7z-magic.com/</a>
        <span class="footer-tag">&bull;</span>
        <span class="footer-tag">COMMISSION SCHEDULE 2026 // BI-WEEKLY & MONTHLY DISBURSEMENTS</span>
      </div>
      <div class="footer-right">
        <span class="footer-tag">OFFICIAL REVENUE MODEL</span>
        <span class="footer-pagination">PAGE 04 // 05</span>
      </div>
    </div>

  </div>
</section>

<!-- ==================== PAGE 5: HOW IT WORKS & NEXT STEPS ==================== -->
<section class="page">
  <div class="ambient-bg"></div>
  <div class="tech-grid"></div>
  <div class="page-content">
    
    <!-- Header -->
    <div class="deck-header">
      <div class="header-brand">
        <img src="{logo_data_uri}" alt="7Z Logo" class="header-logo">
        <div class="header-brand-text">
          <span class="header-brand-title">7Z MAGIC</span>
          <span class="header-brand-sub">Creator & Talent Deck</span>
        </div>
      </div>
      <div class="header-context">
        <span class="header-badge">SECTION 04 // ONBOARDING ROADMAP</span>
        <span class="header-meta">LAUNCH IN 24 HOURS</span>
      </div>
    </div>

    <!-- Main Section Content -->
    <div>
      <div class="section-tag">Fast-Track Implementation</div>
      <h2 class="section-heading">Zero Friction: How to Launch in 3 Simple Steps</h2>
      <p class="section-lead">
        We respect your time. Our talent management team handles all the technical scaffolding so you can focus entirely on creating authentic content and serving your community.
      </p>

      <!-- 3 Steps Grid -->
      <div class="steps-grid">
        <div class="glass-panel step-card">
          <div class="step-num">STEP 01 // 2 HOURS</div>
          <div class="step-title">Claim Your Custom Code</div>
          <div class="step-desc">
            Choose your custom 15% VIP audience discount code (e.g. <code>VIP-YOURNAME15</code>) and your custom tracking link. Your private analytics dashboard is provisioned instantly with zero paperwork.
          </div>
        </div>

        <div class="glass-panel step-card">
          <div class="step-num" style="color:#38BDF8;">STEP 02 // 6 HOURS</div>
          <div class="step-title">Access Vault & Media Kit</div>
          <div class="step-desc">
            Receive your complimentary VIP login to all courses to review hands-on. Download our plug-and-play Media Kit containing 4K cinematic video reels, b-roll footage, and high-converting swipe captions.
          </div>
        </div>

        <div class="glass-panel step-card" style="border-color:rgba(16,185,129,0.35);">
          <div class="step-num" style="color:#34D399;">STEP 03 // 24 HOURS</div>
          <div class="step-title">Publish & Collect 20% Net</div>
          <div class="step-desc">
            Share your link and coupon in your Bio, YouTube descriptions, Stories, TikToks, or Newsletter. Watch conversions in real time on your live dashboard and receive automated 20% net payouts.
          </div>
        </div>
      </div>

      <!-- Contact & Action Bento Box -->
      <div class="contact-bento">
        <div class="glass-panel contact-left">
          <div class="cta-header gold-gradient-text">Ready to Partner With 7Z Magic?</div>
          <div class="contact-row">
            <span class="contact-label">Official Studio & Academy Portal:</span>
            <a href="https://7z-magic.com/" class="contact-value" style="text-decoration:none;">https://7z-magic.com/</a>
          </div>
          <div class="contact-row">
            <span class="contact-label">Marketplace & Masterclasses:</span>
            <a href="https://7z-magic.com/marketplace/" class="contact-value" style="text-decoration:none;">https://7z-magic.com/marketplace/</a>
          </div>
          <div class="contact-row">
            <span class="contact-label">Direct Talent Management Email:</span>
            <span class="contact-value">partners@7z-magic.com</span>
          </div>
          <div class="contact-row">
            <span class="contact-label">Direct Executive Advisory Desk:</span>
            <span class="contact-value">+962 79 702 0089</span>
          </div>
        </div>

        <div class="glass-panel contact-right">
          <div>
            <div style="font-family:'Space Grotesk',sans-serif; font-size:12px; font-weight:700; color:#FFFFFF; margin-bottom:4px;">
              Executive Talent Guarantee
            </div>
            <div style="font-size:9.5px; color:#94A3B8; line-height:1.42; margin-bottom:8px;">
              Every partner is backed by dedicated production support, guaranteed punctual payouts, and uncompromised content quality that protects and elevates your personal brand.
            </div>
          </div>
          <div class="seal-badge">
            <div class="seal-icon">&#9733;</div>
            <div class="seal-text">
              <strong>7Z MAGIC QUALITY STANDARD</strong><br>
              HOLLYWOOD-GRADE AI CINEMA &bull; GLOBAL COMMERCIAL EXCELLENCE
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Footer -->
    <div class="deck-footer">
      <div class="footer-left">
        <a href="https://7z-magic.com/" class="footer-link">https://7z-magic.com/</a>
        <span class="footer-tag">&bull;</span>
        <span class="footer-tag">TALENT & INFLUENCER PARTNERSHIP PROGRAM // 2026 OFFICIAL BRIEFING</span>
      </div>
      <div class="footer-right">
        <span class="footer-tag">FINAL SECTION</span>
        <span class="footer-pagination">PAGE 05 // 05</span>
      </div>
    </div>

  </div>
</section>

</body>
</html>
"""

with open(TEMP_HTML, "w", encoding="utf-8") as f:
    f.write(html_content)

print(f"[2/5] Saved temporary HTML to {TEMP_HTML}")

print("[3/5] Compiling PDF via Chrome Headless...")
os.makedirs(os.path.dirname(OUTPUT_PDF_ASSETS), exist_ok=True)
os.makedirs(os.path.dirname(OUTPUT_PDF_PUBLIC), exist_ok=True)

file_uri = pathlib.Path(TEMP_HTML).as_uri()
cmd = [
    CHROME_PATH,
    "--headless=new",
    "--disable-gpu",
    "--no-pdf-header-footer",
    "--run-all-compositor-stages-before-draw",
    "--virtual-time-budget=3000",
    f"--print-to-pdf={OUTPUT_PDF_ASSETS}",
    file_uri
]

res = subprocess.run(cmd, capture_output=True, text=True)
if res.returncode != 0:
    print("Chrome error:", res.stderr)
    sys.exit(1)

if not os.path.exists(OUTPUT_PDF_ASSETS):
    raise RuntimeError(f"PDF was not generated at {OUTPUT_PDF_ASSETS}")

print(f"[3/5] PDF compiled successfully: {os.path.getsize(OUTPUT_PDF_ASSETS)} bytes")

# Copy to public folder
shutil.copy2(OUTPUT_PDF_ASSETS, OUTPUT_PDF_PUBLIC)
print(f"[3/5] Copied to public download destination: {OUTPUT_PDF_PUBLIC}")

# Clean up temp HTML
if os.path.exists(TEMP_HTML):
    os.remove(TEMP_HTML)

print("[4/5] Inspecting generated PDF with PyMuPDF...")
doc = fitz.open(OUTPUT_PDF_ASSETS)
page_count = len(doc)
print(f"Total Page Count: {page_count}")

if page_count != 5:
    print(f"WARNING: Expected exactly 5 pages, found {page_count}!")
else:
    print("SUCCESS: Exactly 5 pages generated!")

for i, page in enumerate(doc):
    text = page.get_text()
    words = len(text.split())
    rect = page.rect
    print(f"  Page {i+1}: size={rect.width:.2f} x {rect.height:.2f} pt | words={words} | preview: {text[:80].replace(chr(10), ' ')}...")
    if words < 10:
        raise ValueError(f"Page {i+1} appears to be empty or has too few words ({words})!")

print("[5/5] PDF verification completed cleanly!")
