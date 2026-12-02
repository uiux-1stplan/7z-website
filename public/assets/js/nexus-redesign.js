/**
 * 7Z Nexus Redesign — Category Filter, Keyboard Navigation, & Waitlist/Empty State
 * Strict CSP compliant (no inline handlers).
 */
(function () {
  'use strict';

  function initNexusCategories() {
    const strip = document.getElementById('nxCategoryStrip');
    const grid = document.getElementById('productGrid');
    const emptyState = document.getElementById('nxEmptyState');
    const clearBtn = document.getElementById('nxClearFilterBtn');
    const countEl = document.getElementById('nxCatalogCount');
    if (!strip || !grid) return;

    const buttons = Array.from(strip.querySelectorAll('[data-nx-cat]'));
    const cards = Array.from(grid.querySelectorAll('.nx-catalog-card'));

    function updateCounts() {
      buttons.forEach((btn) => {
        const cat = btn.getAttribute('data-nx-cat');
        const badge = btn.querySelector('.nx-cat-count');
        if (!badge) return;
        if (cat === 'all') {
          badge.textContent = String(cards.length);
        } else {
          const n = cards.filter((c) => c.getAttribute('data-category') === cat).length;
          badge.textContent = String(n);
        }
      });
    }

    function applyFilter(cat) {
      let visible = 0;
      cards.forEach((card) => {
        const match = cat === 'all' || card.getAttribute('data-category') === cat;
        card.classList.toggle('hidden', !match);
        if (match) visible += 1;
      });

      buttons.forEach((btn) => {
        const isActive = btn.getAttribute('data-nx-cat') === cat;
        btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      });

      if (countEl) {
        countEl.textContent = String(visible);
      }

      if (emptyState) {
        emptyState.classList.toggle('hidden', visible > 0);
      }
    }

    buttons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        applyFilter(btn.getAttribute('data-nx-cat') || 'all');
      });

      btn.addEventListener('keydown', (e) => {
        const isRtl = document.documentElement.dir === 'rtl';
        let nextIdx = -1;
        if (e.key === 'ArrowRight') {
          nextIdx = isRtl ? idx - 1 : idx + 1;
        } else if (e.key === 'ArrowLeft') {
          nextIdx = isRtl ? idx + 1 : idx - 1;
        } else if (e.key === 'Home') {
          nextIdx = 0;
        } else if (e.key === 'End') {
          nextIdx = buttons.length - 1;
        }
        if (nextIdx >= 0 && nextIdx < buttons.length) {
          e.preventDefault();
          buttons[nextIdx].focus();
        }
      });
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => applyFilter('all'));
    }

    // Header nav triggers
    document.querySelectorAll('[data-nx-nav-cat]').forEach((link) => {
      link.addEventListener('click', () => {
        const cat = link.getAttribute('data-nx-nav-cat') || 'all';
        applyFilter(cat);
      });
    });

    updateCounts();
    applyFilter('all');
  }

  function initFaqAccordion() {
    const faqButtons = document.querySelectorAll('[data-nx-faq-btn]');
    faqButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const expanded = btn.getAttribute('aria-expanded') === 'true';
        const panelId = btn.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        btn.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        if (panel) {
          panel.classList.toggle('hidden', expanded);
        }
      });
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initNexusCategories();
      initFaqAccordion();
    });
  } else {
    initNexusCategories();
    initFaqAccordion();
  }
})();
