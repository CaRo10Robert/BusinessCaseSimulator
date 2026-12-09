/* Language of the page (BC-61). English is the source and stays in the code; the German texts are in de.js.
   T() translates a text the code builds with numbers in it. Every other text the page shows, label for
   screen readers and pop-up is swapped for its German version when it appears (localize). The choice is
   kept in the browser and in the address (?lang=de), so a link opens in the same language. */
(function (root) {
  'use strict';
  const KEY = 'bcs-powerloop-lang';
  let stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) { /* no storage */ }
  const asked = new URLSearchParams(location.search).get('lang');
  const LANG = [asked, stored].find((x) => x === 'de' || x === 'en') || 'en';
  const DE = LANG === 'de' ? root.PL_DE || {} : null;
  const has = (k) => DE !== null && Object.prototype.hasOwnProperty.call(DE, k);
  const fill = (s, v) => (v ? s.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m)) : s);
  const T = (s, v) => fill(has(s) ? DE[s] : s, v);

  // An element with its own text and one of these inline tags is one sentence and is translated as a whole.
  const INLINE = new Set(['B', 'STRONG', 'I', 'EM', 'A', 'CODE', 'SUB', 'SUP', 'BR']);
  const ATTRS = ['aria-label', 'title', 'placeholder'];
  const isBlock = (el) => [...el.children].some((c) => INLINE.has(c.tagName)) && [...el.childNodes].some((n) => n.nodeType === 3 && n.nodeValue.trim());
  // Calls visit(text, put) for every text shown under node; put(german) replaces it. A visit that
  // returns true has handled the text, so the parts of a whole sentence are not visited again.
  function each(node, visit) {
    const el = node.nodeType === 3 ? node.parentElement : node;
    if (!el || el.nodeType !== 1 || el.closest('script, style, [translate=no]')) return;
    if (node.nodeType === 3) {
      const t = node.nodeValue, k = t.trim();
      if (k) visit(k, (d) => { node.nodeValue = t.replace(k, () => d); });
      return;
    }
    for (const a of ATTRS) { const v = node.getAttribute(a); if (v && v.trim()) visit(v.trim(), (d) => node.setAttribute(a, d)); }
    if (isBlock(node) && visit(node.innerHTML.trim(), (d) => { node.innerHTML = d; })) return;
    for (const c of [...node.childNodes]) each(c, visit);
  }
  const swap = (k, put) => { if (!has(k) || DE[k] === k) return false; put(DE[k]); return true; };
  const localize = (node) => each(node, swap);

  function setLang(l) {
    try { localStorage.setItem(KEY, l); } catch (e) { /* no storage: the address keeps it */ }
    const u = new URL(location.href);
    u.searchParams.set('lang', l);
    location.replace(u.href);
  }
  document.querySelectorAll('[data-lang]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === LANG)));
  document.addEventListener('click', (e) => { const b = e.target.closest('[data-lang]'); if (b && b.dataset.lang !== LANG) setLang(b.dataset.lang); });

  if (DE) {
    document.documentElement.lang = 'de';
    localize(document.body);
    new MutationObserver((ms) => {
      for (const m of ms) {
        if (m.type === 'childList') m.addedNodes.forEach(localize);
        else if (!m.target.closest('[translate=no]')) { const v = (m.target.getAttribute(m.attributeName) || '').trim(); swap(v, (d) => m.target.setAttribute(m.attributeName, d)); }
      }
    }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
  }
  root.I18N = { LANG, LOC: DE ? 'de-DE' : 'en-GB', T, localize };
})(window);
