/* Zet oudere samenvattingen (eigen Tailwind-HTML) om naar dezelfde kaart-opbouw als de nieuwe. */
(function () {
  const KEEP = new Set(['co', 'exam', 'warn', 'tip', 'ex', 'idea', 'ic', 'terms', 'term', 'wide', 'steps', 'tw', 'dg', 'sub', 'part', 'bd', 'hero-card', 'kick', 'num', 'known', 'blk', 'ci', 'cx']);
  const cls = (el) => el.getAttribute('class') || '';
  const has = (el, re) => re.test(cls(el));
  const txt = (el) => (el.textContent || '').replace(/\s+/g, ' ').trim();
  const mk = (tag, c, html) => { const e = document.createElement(tag); if (c) e.className = c; if (html != null) e.innerHTML = html; return e; };
  const isCard = (el) => el.tagName === 'DIV' && has(el, /border-l-4/) && has(el, /rounded/) && !has(el, /\bflex\b/);
  const isBanner = (el) => el.tagName === 'DIV' && has(el, /bg-gradient/);
  const isGrid = (el) => el.tagName === 'DIV' && has(el, /\bgrid\b/) && has(el, /grid-cols/);
  const isCode = (el) => el.tagName === 'DIV' && has(el, /bg-slate-9\d\d|bg-gray-9\d\d/);
  const isBox = (el) => el.tagName === 'DIV' && has(el, /\bborder\b/) && has(el, /rounded/) && has(el, /bg-/) && !el.querySelector(':scope > h3') && !el.querySelector('svg');
  function kind(el) {
    const fc = el.firstElementChild; const t = txt(el).toLowerCase();
    const strong = fc && /^(STRONG|B)$/.test(fc.tagName) ? txt(fc).toLowerCase() : t.slice(0, 40);
    if (/^(examen|exam|examenvraag|let op bij het examen)/.test(strong) || has(el, /bg-(red|rose)-/)) return ['exam', '🎓'];
    if (/^(let op|opgelet|valkuil|fout|waarschuwing|pas op|veelgemaakt)/.test(strong) || has(el, /bg-amber-|bg-yellow-|bg-orange-/) && /^(let op|⚠)/.test(strong)) return ['warn', '⚠️'];
    if (/^(tip|truc|ezelsbrug|onthoud)/.test(strong)) return ['tip', '💡'];
    if (/^(voorbeeld|example|casus|case|functionality|oefening)/.test(strong)) return ['ex', '🔎'];
    if (/^(waarom|idee|kern|samenvatting|regel|vuistregel)/.test(strong)) return ['idea', '🧠'];
    return ['ex', '🔎'];
  }
  function toTerms(grid) {
    const t = mk('div', 'terms');
    [...grid.children].forEach((c) => {
      const term = mk('div', 'term'); const f = c.firstElementChild;
      if (f && (/^H\d$/.test(f.tagName) || has(f, /font-(bold|semibold)/)) && f.children.length < 3) { term.append(mk('b', '', f.innerHTML)); const rest = mk('div', ''); [...c.childNodes].filter((n) => n !== f).forEach((n) => rest.append(n)); term.append(rest); }
      else { while (c.firstChild) term.append(c.firstChild); }
      t.append(term);
    });
    return t;
  }
  function convert(parent) {
    [...parent.children].forEach((el) => {
      const tag = el.tagName;
      if (tag === 'svg' || tag === 'FIGURE') { if (tag === 'FIGURE') { el.className = 'dg'; el.removeAttribute('style'); convertFig(el); } return; }
      if (isBanner(el)) { const h = el.querySelector('h1,h2,h3,h4'); const p = mk('div', 'part', (h ? h.innerHTML : txt(el))); const sub = el.querySelector('p'); if (sub) p.append(mk('span', '', ' · ' + txt(sub))); el.replaceWith(p); return; }
      if (isGrid(el)) { const t = toTerms(el); el.replaceWith(t); convert(t); return; }
      if (isCode(el)) { const pre = mk('pre', '', ''); pre.append(mk('code', '', el.innerHTML)); el.replaceWith(pre); return; }
      if (isCard(el)) {
        const h3 = [...el.children].find((c) => /^H[34]$/.test(c.tagName));
        if (h3) { const sub = mk('div', 'sub'); while (el.firstChild) sub.append(el.firstChild); el.replaceWith(sub); convert(sub); }
        else { const nodes = [...el.childNodes]; nodes.forEach((n) => el.before(n)); el.remove(); convert(parent); }
        return;
      }
      if (isBox(el)) { const [k, ic] = kind(el); const co = mk('div', 'co ' + k); co.append(mk('span', 'ic', ic)); const d = mk('div', ''); while (el.firstChild) d.append(el.firstChild); co.append(d); el.replaceWith(co); convert(d); return; }
      if (tag === 'TABLE') { const w = mk('div', 'tw'); el.replaceWith(w); w.append(el); return; }
      if (tag === 'DIV' && has(el, /overflow-x-auto/) && el.querySelector(':scope > table')) { const tb = el.querySelector(':scope > table'); const w = mk('div', 'tw'); el.replaceWith(w); w.append(tb); return; }
      if (tag === 'OL') { el.className = 'steps'; el.querySelectorAll(':scope > li').forEach((li) => convert(li)); return; }
      convert(el);
    });
  }
  function convertFig(fig) { fig.querySelectorAll('figcaption').forEach((c) => (c.className = '')); }
  function strip(root) {
    root.querySelectorAll('*').forEach((e) => {
      if (e.closest('svg')) return;
      const keep = [...e.classList].filter((c) => KEEP.has(c));
      if (keep.length) e.setAttribute('class', keep.join(' ')); else e.removeAttribute('class');
      if (e.hasAttribute('style') && !/^(SVG|FIGURE)$/.test(e.tagName)) e.removeAttribute('style');
    });
  }
  window.svUpgradeOld = function (container, rec) {
    if (container.querySelector('details.blk')) return false;
    const kids = [...container.children];
    const h2s = kids.filter((k) => k.tagName === 'H2');
    if (h2s.length < 2) return false;
    const first = kids.indexOf(h2s[0]);
    const pre = kids.slice(0, first);
    // hero
    const hero = mk('div', 'hero-card'); let kick = '';
    pre.forEach((n) => {
      if (isBanner(n) || n.querySelector && n.querySelector('h1')) { const h = n.matches('h1') ? n : n.querySelector('h1,h2'); if (h && !kick) { kick = txt(h); hero.append(mk('div', 'kick', kick)); n.querySelectorAll('p').forEach((p) => hero.append(mk('p', '', p.innerHTML))); return; } }
      if (n.tagName === 'H1') { if (!kick) { kick = txt(n); hero.append(mk('div', 'kick', kick)); } return; }
      const c = n.cloneNode(true); if (n.tagName === 'DIV') { [...n.childNodes].forEach((x) => hero.append(x)); } else hero.append(n);
    });
    const out = document.createDocumentFragment(); if (hero.children.length) out.append(hero);
    h2s.forEach((h, i) => {
      const end = i + 1 < h2s.length ? kids.indexOf(h2s[i + 1]) : kids.length;
      const body = mk('div', 'bd'); kids.slice(kids.indexOf(h) + 1, end).forEach((n) => body.append(n));
      convert(body);
      const label = txt(h); const m = label.match(/^(\d+)[.)]\s*(.*)$/);
      const d = mk('details', 'blk c' + (i % 6)); d.open = true;
      const sum = mk('summary', ''); sum.append(mk('span', 'num', m ? m[1] : String(i + 1)));
      sum.append(mk('h2', '', (m ? m[2] : h.innerHTML)));
      sum.append(mk('span', 'known', 'Nog leren')); d.append(sum); d.append(body); out.append(d);
    });
    container.textContent = ''; container.append(out); strip(container);
    return true;
  };
})();
