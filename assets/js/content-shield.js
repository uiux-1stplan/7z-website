(() => {
  'use strict';
  const isAdminPath = () => {
    const path = (window.location.pathname || '').toLowerCase();
    return path === '/admin' || path.startsWith('/admin/');
  };
  const syncAdminExemption = () => {
    document.documentElement.classList.toggle('admin-shield-exempt', isAdminPath());
  };
  syncAdminExemption();

  const isEditable = (el) => {
    if (!el || el.nodeType !== 1) return false;
    const tag = (el.tagName || '').toUpperCase();
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
    if (el.isContentEditable) return true;
    return Boolean(el.closest && el.closest('input, textarea, select, [contenteditable="true"]'));
  };

  const blockEvent = (e) => {
    if (isAdminPath()) return;
    if (isEditable(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    return false;
  };

  ['contextmenu', 'selectstart', 'copy', 'cut', 'dragstart'].forEach((evt) => {
    document.addEventListener(evt, blockEvent, true);
  });

  document.addEventListener('selectionchange', () => {
    if (isAdminPath()) return;
    if (isEditable(document.activeElement)) return;
    const sel = window.getSelection && window.getSelection();
    if (sel && sel.rangeCount > 0 && String(sel).length > 0) {
      try { sel.removeAllRanges(); } catch (_) {}
    }
  }, true);

  window.addEventListener('keydown', (e) => {
    if (isAdminPath()) return;
    const key = (e.key || '').toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && ['c','x','a'].includes(key) && !isEditable(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      return false;
    }
  }, true);
})();
