/* Samenvattingen v2 – front-end (geen build-stap nodig) */
'use strict';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => {
  const n = Object.assign(document.createElement(tag), props);
  for (const k of kids.flat()) if (k != null) n.append(k);
  return n;
};
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const NO_COURSE = 'Zonder vak';

const S = {
  items: [], cur: null, tab: 'read', filter: 'all', query: '', ai: false,
  chat: [], cards: [], cardIdx: 0, exam: null, score: null,
  recent: JSON.parse(localStorage.getItem('sv_recent') || '[]'),
};

/* ---------- API ---------- */
async function api(path, opts = {}) {
  const res = await fetch('/api/' + path, {
    method: opts.method || 'GET',
    headers: opts.body ? { 'Content-Type': 'application/json' } : undefined,
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && path !== 'login') { showLogin(); throw new Error('Niet ingelogd.'); }
  if (!res.ok) throw new Error(data.error || `Fout ${res.status}`);
  return data;
}
let statusTimer;
function say(msg, kind = '') {
  const s = $('status'); s.textContent = msg; s.className = 'status ' + kind;
  clearTimeout(statusTimer); if (msg) statusTimer = setTimeout(() => (s.textContent = ''), 4000);
}

/* ---------- Start & login ---------- */
function showLogin() { $('app').classList.add('hidden'); $('login').classList.remove('hidden'); $('loginPw').focus(); }
async function boot() {
  try {
    const sess = await api('session');
    S.ai = sess.ai;
    if (!sess.authed) return showLogin();
  } catch (e) {
    $('login').classList.remove('hidden'); $('loginErr').textContent = e.message; return;
  }
  $('login').classList.add('hidden'); $('app').classList.remove('hidden');
  await loadItems();
  route();
}
$('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault(); $('loginErr').textContent = '';
  try { await api('login', { method: 'POST', body: { password: $('loginPw').value } }); $('loginPw').value = ''; boot(); }
  catch (err) { $('loginErr').textContent = err.message; }
});
$('btnLogout').onclick = async () => { await api('logout', { method: 'POST' }).catch(() => {}); showLogin(); };

async function loadItems() {
  S.items = (await api('summaries')).items;
  renderTree(); renderCourseList();
}

/* ---------- Routing ---------- */
function go(hash) { location.hash = hash; }
window.addEventListener('hashchange', route);
async function route() {
  const [, kind, id] = location.hash.split('/');
  closeMenu();
  if (kind === 'plan') return showPlan();
  if (kind === 'oefen') { S.cur = null; renderTree(); return showOef(); }
  if (kind === 's' && id) return openSummary(id);
  if (kind === 'new') return openEditor(null);
  if (kind === 'edit' && id) return openEditor(id);
  showView('Home'); renderHome();
}
function showView(name) {
  for (const v of ['Home', 'Reader', 'Edit', 'Plan', 'Oef']) $('view' + v).classList.toggle('hidden', v !== name);
  $('crumb').textContent = name === 'Home' ? 'Overzicht' : name === 'Edit' ? 'Bewerken' : '';
  window.scrollTo(0, 0);
}

/* ---------- Sidebar ---------- */
const matches = (m) => {
  const q = S.query.trim().toLowerCase();
  if (S.filter === 'fav' && !m.favorite) return false;
  if (S.filter === 'todo' && m.status === 'klaar') return false;
  return !q || (m.title + ' ' + m.course).toLowerCase().includes(q);
};
function groupByCourse(list) {
  const map = new Map();
  for (const m of list) { const k = m.course || NO_COURSE; if (!map.has(k)) map.set(k, []); map.get(k).push(m); }
  return [...map.entries()].sort((a, b) => (a[0] === NO_COURSE) - (b[0] === NO_COURSE) || a[0].localeCompare(b[0], 'nl'));
}
const shortTitle = (m) => { const c = (m.course || '').trim(); let t = m.title; if (c && t.toLowerCase().startsWith(c.toLowerCase())) t = t.slice(c.length).replace(/^\s*[—–-]\s*/, ''); return t || m.title; };
// Subcategorieen per vak (afgeleid uit titel; enkel bij vakken met genoeg items)
function svSubOf(course, m) {
  const t = m.title.toLowerCase();
  if (/software modeling/i.test(course)) {
    if (/examenverloop/.test(t)) return 'Algemeen';
    if (/praktijk|diagrammen|examenaanpak|erd-oefeningen|uml-oefeningen/.test(t)) return 'Praktijk';
    return 'Theorie';
  }
  if (/mijn project|project/.test(t)) return 'Project';
  if (/oefen|examen|exam|quiz|horloge|cheat|spiek|pool/.test(t)) return 'Oefenen en examen';
  if (/praktijk/.test(t)) return 'Praktijk';
  if (/theorie/.test(t)) return 'Theorie';
  return 'Algemeen';
}
function svSubGroups(course, items) {
  if (items.length < 5) return null;
  const map = new Map();
  for (const m of items) { const k = svSubOf(course, m); if (!map.has(k)) map.set(k, []); map.get(k).push(m); }
  if (map.size < 2) return null;
  const order = ['Algemeen', 'Theorie', 'Praktijk', 'Project', 'Oefenen en examen'];
  return [...map.entries()].sort((a, b) => order.indexOf(a[0]) - order.indexOf(b[0]));
}
function renderTree() {
  const tree = $('tree'); tree.textContent = '';
  const list = S.items.filter(matches);
  if (!list.length) { tree.append(el('p', { className: 'muted small', style: 'padding:12px', textContent: S.items.length ? 'Niets gevonden.' : 'Nog geen samenvattingen.' })); return; }
  const openAll = !!S.query.trim();
  for (const [course, items] of groupByCourse(list)) {
    const hasActive = items.some((m) => S.cur && m.id === S.cur.id);
    const d = el('details', { className: 'group', open: openAll || hasActive || items.length <= 4 });
    d.append(el('summary', {}, el('span', { className: 'gname', textContent: course }), el('span', { className: 'count', textContent: items.length })));
    const mkItem = (m) => {
      const b = el('button', { className: 'item' + (S.cur && S.cur.id === m.id ? ' active' : ''), type: 'button', onclick: () => go('#/s/' + m.id) },
        el('span', { className: 'dot ' + m.status, title: m.status }), el('span', { className: 't' }, el('span', { className: 'tin', textContent: (m.favorite ? '★ ' : '') + shortTitle(m) })));
      b.title = m.title;
      b.onmouseenter = () => { const t = b.querySelector('.t'), n = t.firstChild, d = n.scrollWidth - t.clientWidth; if (d > 0) { t.classList.add('hov'); n.style.transition = `transform ${Math.max(1, d / 45)}s linear .25s`; n.style.transform = `translateX(-${d + 6}px)`; } };
      b.onmouseleave = () => { const t = b.querySelector('.t'), n = t.firstChild; t.classList.remove('hov'); n.style.transition = 'transform .25s'; n.style.transform = ''; };
      return b;
    };
    if (/software modeling/i.test(course)) {
      const oef = el('button', { className: 'item oef-item' + (location.hash === '#/oefen' ? ' active' : ''), type: 'button', onclick: () => go('#/oefen') }, el('span', { className: 'dot' }), el('span', { className: 't' }, el('span', { className: 'tin', textContent: '🎯 Diagrammen oefenen' })));
      oef.title = 'Interactieve oefeningen: use case, ERD, class, sequence en MVC';
      d.append(oef); if (location.hash === '#/oefen') d.open = true;
    }
    const sorted = items.sort((a, b) => a.title.localeCompare(b.title, 'nl', { numeric: true }));
    const subs = svSubGroups(course, sorted);
    if (!subs) sorted.forEach((m) => d.append(mkItem(m)));
    else {
      let opened; try { opened = JSON.parse(localStorage.getItem('sv_subopen') || '{}'); } catch { opened = {}; }
      for (const [sub, its] of subs) {
        const key = course + '|' + sub, act = its.some((m) => S.cur && m.id === S.cur.id);
        const sd = el('details', { className: 'subgroup', open: openAll || act || opened[key] === 1 });
        sd.append(el('summary', {}, el('span', { className: 'gname', textContent: sub }), el('span', { className: 'count', textContent: its.length })));
        sd.addEventListener('toggle', () => { let o; try { o = JSON.parse(localStorage.getItem('sv_subopen') || '{}'); } catch { o = {}; } if (sd.open) o[key] = 1; else delete o[key]; localStorage.setItem('sv_subopen', JSON.stringify(o)); });
        its.forEach((m) => sd.append(mkItem(m)));
        d.append(sd);
      }
    }
    tree.append(d);
  }
}
function renderCourseList() {
  const dl = $('courseList'); dl.textContent = '';
  for (const [c] of groupByCourse(S.items)) if (c !== NO_COURSE) dl.append(el('option', { value: c }));
}
$('search').addEventListener('input', (e) => { S.query = e.target.value; renderTree(); });
for (const [id, f] of [['fltAll', 'all'], ['fltFav', 'fav'], ['fltTodo', 'todo']]) {
  $(id).onclick = () => { S.filter = f; for (const [i, g] of [['fltAll', 'all'], ['fltFav', 'fav'], ['fltTodo', 'todo']]) $(i).classList.toggle('active', g === f); renderTree(); };
}
const closeMenu = () => { $('sidebar').classList.remove('open'); $('scrim').classList.remove('open'); };
const wide = () => matchMedia('(min-width: 901px)').matches;
const applySide = () => $('app').classList.toggle('side-off', localStorage.getItem('sv_side_off') === '1');
applySide();
$('btnMenu').onclick = () => {
  if (wide()) { localStorage.setItem('sv_side_off', localStorage.getItem('sv_side_off') === '1' ? '0' : '1'); applySide(); }
  else { $('sidebar').classList.add('open'); $('scrim').classList.add('open'); }
};
$('scrim').onclick = closeMenu;
$('btnNew').onclick = () => go('#/new');
$('btnTheme').onclick = () => {
  const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.dataset.theme = next; localStorage.setItem('sv_theme', next);
};
$('crumb').onclick = () => go('#/');
document.addEventListener('keydown', (e) => {
  const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
  if (e.key === '/' && !typing) { e.preventDefault(); $('search').focus(); }
  if (e.key === 'Escape') document.activeElement.blur();
  if (S.tab === 'cards' && !typing && !$('viewReader').classList.contains('hidden')) {
    if (e.key === 'ArrowRight') nextCard(1); if (e.key === 'ArrowLeft') nextCard(-1);
    if (e.key === ' ') { e.preventDefault(); document.querySelector('.flip')?.classList.toggle('flipped'); }
  }
});

/* ---------- Home ---------- */
function summaryCard(m) {
  return el('button', { className: 'card', type: 'button', onclick: () => go('#/s/' + m.id) },
    el('span', { className: 'badge', textContent: m.course || NO_COURSE }),
    el('h4', { textContent: (m.favorite ? '★ ' : '') + shortTitle(m), title: m.title }),
    el('div', { className: 'muted', textContent: `${m.words} woorden · ${new Date(m.updated).toLocaleDateString('nl-BE')} · ${m.status === 'klaar' ? '✔ klaar' : m.status === 'bezig' ? 'bezig' : 'nog te doen'}` }));
}
function renderHome() {
  const all = S.items;
  const done = all.filter((m) => m.status === 'klaar').length;
  $('homeSub').textContent = all.length ? `${all.length} samenvattingen in ${groupByCourse(all).length} vak(ken).` : 'Nog niets hier. Maak een nieuwe samenvatting of importeer je oude Gists.';
  const stats = $('stats'); stats.textContent = '';
  for (const [n, l] of [[all.length, 'Samenvattingen'], [groupByCourse(all).filter(([c]) => c !== NO_COURSE).length, 'Vakken'], [done, 'Afgewerkt'], [all.filter((m) => m.favorite).length, 'Favorieten']])
    stats.append(el('div', { className: 'stat' }, el('b', { textContent: n }), el('span', { textContent: l })));
  const grid = $('courseGrid'); grid.textContent = '';
  if (!all.length) grid.append(el('div', { className: 'empty', textContent: 'Geen vakken nog.' }));
  for (const [course, items] of groupByCourse(all)) {
    const d = items.filter((m) => m.status === 'klaar').length;
    grid.append(el('button', { className: 'card', type: 'button', onclick: () => { $('search').value = course === NO_COURSE ? '' : course; S.query = $('search').value; renderTree(); const f = items.sort((a, b) => b.updated.localeCompare(a.updated))[0]; if (f) go('#/s/' + f.id); } },
      el('h4', { textContent: course }), el('div', { className: 'muted', textContent: `${items.length} samenvatting${items.length === 1 ? '' : 'en'} · ${d} klaar` }),
      el('div', { className: 'bar' }, el('i', { style: `width:${Math.round((d / items.length) * 100)}%` }))));
  }
  const byId = new Map(all.map((m) => [m.id, m]));
  const recent = S.recent.map((id) => byId.get(id)).filter(Boolean).slice(0, 6);
  fill($('recentGrid'), recent.length ? recent : all.slice(0, 6), 'Nog niets geopend.');
  const favs = all.filter((m) => m.favorite);
  $('favTitle').classList.toggle('hidden', !favs.length); $('favGrid').classList.toggle('hidden', !favs.length);
  fill($('favGrid'), favs, '');
}
function fill(box, list, emptyMsg) {
  box.textContent = '';
  if (!list.length && emptyMsg) box.append(el('div', { className: 'empty', textContent: emptyMsg }));
  for (const m of list) box.append(summaryCard(m));
}

/* ---------- Inhoud omzetten naar HTML ---------- */
function parseStructured(rec) {
  try { return rec.format === 'json' ? JSON.parse(rec.content) : new Function('return (' + rec.content + ');')(); } catch { return null; }
}
function bodyOf(rec) {
  if (rec.format === 'json' || rec.format === 'javascript') {
    const p = parseStructured(rec);
    if (p && typeof p === 'object') return { text: p.summary || p.content || '', obj: p };
    return { text: rec.content, obj: null };
  }
  return { text: rec.content, obj: null };
}
function toHtml(rec) {
  const { text, obj } = bodyOf(rec);
  let html;
  if (rec.format === 'text') html = '<p>' + esc(text).replace(/\n{2,}/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
  else if (String(text).trim().startsWith('<')) html = text;
  else if (!text && obj) html = '<pre><code>' + esc(JSON.stringify(obj, null, 2)) + '</code></pre>';
  else html = marked.parse(String(text), { gfm: true, breaks: false });
  return DOMPurify.sanitize(html, { ADD_ATTR: ['target'] });
}
function renderInto(container, rec, tocBox) {
  container.innerHTML = toHtml(rec);
  // Opnieuw getekende diagrammen voor oudere SMD-samenvattingen (zie diagrams-old.js)
  const dk = /Software Modeling/.test(rec.title || '') ? (/DIAGRAMMEN/.test(rec.title) ? 'smd-diagrammen' : /PRAKTIJK/.test(rec.title) ? 'smd-praktijk' : /THEORIE/.test(rec.title) ? 'smd-theorie' : '') : '';
  if (dk && window.SV_DIAGRAMS && window.SV_DIAGRAMS[dk]) {
    container.querySelectorAll('svg').forEach((old, i) => {
      const n = window.SV_DIAGRAMS[dk][i]; if (!n) return;
      const t = document.createElement('div'); t.innerHTML = n; old.replaceWith(t.firstElementChild);
    });
  }
  try { if (rec.format === 'javascript' && window.svUpgradeOld) window.svUpgradeOld(container, rec); } catch (e) { console.warn('upgrade', e); }
  if (rec.id) {
    const key = 'sv_known_' + rec.id; let known = []; try { known = JSON.parse(localStorage.getItem(key) || '[]'); } catch {}
    container.querySelectorAll('details.blk').forEach((d, i) => {
      const k = d.querySelector('.known'); if (!k) return;
      const set = (on) => { d.classList.toggle('done', on); k.textContent = on ? '✓ Gekend' : 'Nog leren'; };
      set(known.includes(i));
      k.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const on = !d.classList.contains('done'); set(on); known = on ? [...new Set([...known, i])] : known.filter((x) => x !== i); localStorage.setItem(key, JSON.stringify(known)); };
    });
  }
  if (rec.id && !container.querySelector('details.blk')) {
    // Oudere samenvattingen (eigen HTML): ook een "Nog leren / Gekend"-knop per onderdeel
    const key2 = 'sv_known2_' + rec.id; let kn = []; try { kn = JSON.parse(localStorage.getItem(key2) || '[]'); } catch {}
    const cardOf = (h) => (h.tagName === 'H3' ? h.closest('div[class*="rounded"]') : null);
    let hs = [...container.querySelectorAll('h3')].filter((h) => cardOf(h));
    if (hs.length < 3) hs = [...container.querySelectorAll('h2')];
    hs.forEach((h, i) => {
      const unit = cardOf(h) || h;
      const b = document.createElement('button'); b.type = 'button'; b.className = 'known known-old';
      const set = (on) => { unit.classList.toggle('done', on); b.textContent = on ? '✓ Gekend' : 'Nog leren'; };
      set(kn.includes(i));
      b.onclick = (e) => { e.preventDefault(); e.stopPropagation(); const on = !unit.classList.contains('done'); set(on); kn = on ? [...new Set([...kn, i])] : kn.filter((x) => x !== i); localStorage.setItem(key2, JSON.stringify(kn)); };
      h.appendChild(b);
    });
  }
  container.querySelectorAll('a[href^="http"]').forEach((a) => { a.target = '_blank'; a.rel = 'noopener noreferrer'; });
  if (!tocBox) return;
  tocBox.textContent = '';
  const used = new Set();
  container.querySelectorAll('h1, h2, h3').forEach((h, i) => {
    let id = ([...h.childNodes].filter((n) => !(n.classList && n.classList.contains('known'))).map((n) => n.textContent).join('') || 'sectie').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'sectie-' + i;
    while (used.has(id)) id += '-x'; used.add(id); h.id = id;
    tocBox.append(el('a', { href: '#', className: h.tagName === 'H3' ? 'l3' : '', textContent: [...h.childNodes].filter((n) => !(n.classList && n.classList.contains('known'))).map((n) => n.textContent).join('').trim(), onclick: (e) => { e.preventDefault(); h.scrollIntoView({ behavior: 'smooth' }); } }));
  });
  if (!tocBox.children.length) tocBox.append(el('span', { className: 'muted small', textContent: 'Geen koppen.' }));
}

/* ---------- Lezer ---------- */
async function openSummary(id) {
  showView('Reader');
  try { S.cur = (await api('summaries/' + id)).item; } catch (e) { say(e.message, 'err'); return go('#/'); }
  S.recent = [id, ...S.recent.filter((x) => x !== id)].slice(0, 12); localStorage.setItem('sv_recent', JSON.stringify(S.recent));
  S.chat = []; S.cards = []; S.exam = null; S.score = null;
  $('chatLog').innerHTML = '<div class="msg bot">Stel een vraag over deze samenvatting. De tutor gebruikt de tekst als context.</div>';
  $('crumb').textContent = S.cur.course || NO_COURSE;
  $('rCourse').textContent = S.cur.course || NO_COURSE;
  $('rTitle').textContent = S.cur.title;
  $('rMeta').textContent = `${S.cur.words} woorden · ca. ${Math.max(1, Math.round(S.cur.words / 200))} min leestijd · bijgewerkt ${new Date(S.cur.updated).toLocaleDateString('nl-BE')}`;
  syncReaderControls();
  renderInto($('doc'), S.cur, $('toc'));
  $('inSearch').value = ''; $('matchInfo').textContent = '';
  setTab('read'); renderTree(); if (typeof applyAnchor === 'function') applyAnchor();
}
function syncReaderControls() {
  $('rFav').textContent = S.cur.favorite ? '★' : '☆';
  $('rStatus').value = S.cur.status || 'todo';
}
async function patch(fields) {
  const { item } = await api('summaries/' + S.cur.id, { method: 'PATCH', body: fields });
  S.cur = item; const i = S.items.findIndex((m) => m.id === item.id);
  const { content, ...meta } = item; S.items[i] = meta; syncReaderControls(); renderTree();
}
$('rFav').onclick = () => patch({ favorite: !S.cur.favorite }).catch((e) => say(e.message, 'err'));
$('rStatus').onchange = (e) => patch({ status: e.target.value }).then(() => say('Voortgang opgeslagen', 'ok')).catch((e) => say(e.message, 'err'));
$('rEdit').onclick = () => go('#/edit/' + S.cur.id);
$('rPrint').onclick = () => { setTab('read'); print(); };
$('rExport').onclick = () => {
  const ext = S.cur.format === 'markdown' ? 'md' : S.cur.format === 'text' ? 'txt' : S.cur.format === 'json' ? 'json' : 'js';
  const a = el('a', { href: URL.createObjectURL(new Blob([S.cur.content], { type: 'text/plain' })), download: S.cur.title.replace(/[^\w\- ]+/g, '') + '.' + ext });
  a.click(); URL.revokeObjectURL(a.href);
};
$('rDelete').onclick = async () => {
  if (!confirm(`"${S.cur.title}" definitief verwijderen?`)) return;
  try { await api('summaries/' + S.cur.id, { method: 'DELETE' }); S.items = S.items.filter((m) => m.id !== S.cur.id); S.cur = null; renderTree(); go('#/'); say('Verwijderd', 'ok'); }
  catch (e) { say(e.message, 'err'); }
};
document.querySelectorAll('.tab').forEach((t) => (t.onclick = () => setTab(t.dataset.tab)));
function setTab(tab) {
  S.tab = tab;
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === tab));
  for (const [k, id] of [['read', 'tabRead'], ['quiz', 'tabQuiz'], ['cards', 'tabCards'], ['tutor', 'tabTutor']]) $(id).classList.toggle('hidden', k !== tab);
  if (tab === 'quiz' && !$('quizConfig').children.length) renderQuizConfig();
  if (tab === 'cards') renderCards();
}

/* zoeken in tekst */
let marks = [], markIdx = -1;
$('inSearch').addEventListener('input', (e) => highlight(e.target.value));
$('inSearch').addEventListener('keydown', (e) => { if (e.key === 'Enter' && marks.length) { markIdx = (markIdx + (e.shiftKey ? -1 : 1) + marks.length) % marks.length; focusMark(); } });
function highlight(q) {
  const doc = $('doc');
  doc.querySelectorAll('mark').forEach((m) => m.replaceWith(document.createTextNode(m.textContent)));
  doc.normalize(); marks = []; markIdx = -1; q = q.trim();
  if (q.length < 2) { $('matchInfo').textContent = ''; return; }
  const re = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
  const walker = document.createTreeWalker(doc, NodeFilter.SHOW_TEXT);
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  for (const n of nodes) {
    if (!re.test(n.nodeValue)) continue; re.lastIndex = 0;
    const frag = document.createDocumentFragment(); let last = 0, m;
    while ((m = re.exec(n.nodeValue))) {
      frag.append(n.nodeValue.slice(last, m.index)); const mk = el('mark', { textContent: m[0] }); frag.append(mk); marks.push(mk); last = m.index + m[0].length;
      if (!m[0]) re.lastIndex++;
    }
    frag.append(n.nodeValue.slice(last)); n.replaceWith(frag);
  }
  $('matchInfo').textContent = marks.length ? `${marks.length} resultaten · Enter = volgende` : 'Geen resultaten';
  if (marks.length) { markIdx = 0; focusMark(); }
}
function focusMark() { marks.forEach((m) => m.classList.remove('cur')); marks[markIdx].classList.add('cur'); marks[markIdx].scrollIntoView({ block: 'center', behavior: 'smooth' }); $('matchInfo').textContent = `${markIdx + 1} / ${marks.length}`; }

/* ---------- Quiz ---------- */
function examPool() { const p = S.cur.format === 'json' ? parseStructured(S.cur) : S.cur.format === 'javascript' ? parseStructured(S.cur) : null; return p && p.examPool && ['essay', 'hard', 'standard'].some((k) => Array.isArray(p.examPool[k]) && p.examPool[k].length) ? p.examPool : null; }
function renderQuizConfig() {
  const box = $('quizConfig'); box.textContent = ''; $('quizOut').textContent = ''; $('quizScore').classList.add('hidden');
  const pool = examPool();
  if (pool) {
    const inputs = {}; const cfg = el('div', { className: 'cfg' });
    const chapters = [...new Set(['essay', 'hard', 'standard'].flatMap((k) => (pool[k] || []).map((q) => q.chapter)).filter(Boolean))].sort();
    const chap = el('select', {}, el('option', { value: '', textContent: 'Alle hoofdstukken' }), chapters.map((c) => el('option', { value: c, textContent: c })));
    for (const [k, label, def] of [['standard', 'Standaardvragen (1 pt)', 10], ['hard', 'Moeilijke vragen (2 pt)', 5], ['essay', 'Open vragen (5 pt)', 2]]) {
      const n = (pool[k] || []).length; if (!n) continue;
      inputs[k] = el('input', { type: 'number', min: 0, max: n, value: Math.min(def, n) });
      cfg.append(el('label', {}, `${label} (van ${n})`, inputs[k]));
    }
    cfg.append(el('label', {}, 'Hoofdstuk', chap), el('button', { className: 'btn primary', type: 'button', textContent: 'Start oefenexamen', onclick: () => startExam(pool, inputs, chap.value) }));
    box.append(el('p', { className: 'muted', textContent: 'Deze samenvatting bevat een eigen vragenpool: stel je oefenexamen samen.' }), cfg);
  } else {
    const count = el('select', {}, [5, 10, 15, 20].map((n) => el('option', { value: n, textContent: n, selected: n === 10 })));
    const kind = el('select', {}, el('option', { value: 'mix', textContent: 'Mix' }), el('option', { value: 'mc', textContent: 'Meerkeuze' }), el('option', { value: 'open', textContent: 'Open vragen' }));
    const go_ = el('button', { className: 'btn primary', type: 'button', textContent: 'Start quiz (AI)', onclick: async () => {
      go_.disabled = true; $('quizOut').innerHTML = '<p class="muted">De AI stelt je vragen op…</p>';
      try { const { questions } = await api('ai', { method: 'POST', body: { mode: 'quiz', id: S.cur.id, count: +count.value, kind: kind.value } }); S.score = null; $('quizScore').classList.add('hidden'); renderQuestions(questions.map((q) => ({ ...q, points: 0 }))); }
      catch (e) { $('quizOut').innerHTML = ''; $('quizOut').append(el('p', { className: 'error', textContent: e.message })); }
      go_.disabled = false;
    } });
    box.append(el('div', { className: 'cfg' }, el('label', {}, 'Aantal vragen', count), el('label', {}, 'Type', kind), go_),
      !S.ai ? el('p', { className: 'muted small', textContent: 'Tip: zet GEMINI_API_KEY in Netlify om AI-quizzen, flashcards en de tutor te gebruiken.' }) : '');
  }
}
const shuffle = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
function startExam(pool, inputs, chapter) {
  const f = (l) => (chapter ? l.filter((q) => q.chapter === chapter) : l);
  const pts = { standard: 1, hard: 2, essay: 5 }; let sel = [];
  for (const k of Object.keys(inputs)) sel.push(...shuffle(f(pool[k] || [])).slice(0, Math.max(0, +inputs[k].value || 0)).map((q) => ({ ...q, kind: k, points: q.points || pts[k] })));
  if (!sel.length) return say('Kies minstens 1 vraag.', 'err');
  sel = shuffle(sel); S.score = { earned: 0, total: sel.reduce((s, q) => s + q.points, 0), done: 0, count: sel.length };
  renderQuestions(sel); updateScore();
}
function updateScore() {
  const b = $('quizScore'), s = S.score; if (!s) return b.classList.add('hidden');
  b.classList.remove('hidden'); b.textContent = '';
  b.append(el('span', { textContent: `Score: ${s.earned} / ${s.total}` }), el('span', { textContent: `${s.done} van ${s.count} beantwoord` }));
}
function award(p) { if (!S.score) return; S.score.earned += p; S.score.done++; updateScore(); }
const norm = (v) => String(v || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
function renderQuestions(qs) {
  const out = $('quizOut'); out.textContent = '';
  qs.forEach((q, i) => {
    const card = el('article', { className: 'q' });
    const fb = el('div', { className: 'fb hidden' });
    const show = (text, cls) => { fb.textContent = text; fb.className = 'fb ' + cls; };
    card.append(el('div', {}, q.chapter ? el('span', { className: 'badge', textContent: q.chapter }) : '', q.points ? el('span', { className: 'pts', textContent: `${q.points} pt` }) : ''), el('h4', { textContent: `${i + 1}. ${q.question}` }));
    if (q.kind === 'essay' || q.type === 'open') {
      const ta = el('textarea', { rows: 3, placeholder: 'Typ je antwoord…' });
      const reveal = el('button', { className: 'btn primary', type: 'button', style: 'margin-top:8px', textContent: q.kind === 'essay' ? 'Toon modelantwoord' : 'Controleer met AI' });
      reveal.onclick = async () => {
        reveal.disabled = true;
        if (q.kind === 'essay') {
          show(q.answer || '(geen modelantwoord)', '');
          const row = el('div', { className: 'row gap' });
          for (const [label, p] of [[`Volledig juist (+${q.points})`, q.points], [`Deels (+${q.points / 2})`, q.points / 2], ['Fout (+0)', 0]])
            row.append(el('button', { className: 'btn', type: 'button', textContent: label, onclick: () => { row.querySelectorAll('button').forEach((b) => (b.disabled = true)); award(p); } }));
          card.append(row);
        } else {
          show('AI controleert je antwoord…', '');
          try { const r = await api('ai', { method: 'POST', body: { mode: 'grade', question: q.question, answer: q.answer, userAnswer: ta.value } }); show((r.correct ? '✅ Goed! ' : '❌ Niet helemaal. ') + r.feedback, r.correct ? 'correct' : 'wrong'); }
          catch (e) { show('Kon niet controleren: ' + e.message, 'wrong'); reveal.disabled = false; }
        }
      };
      card.append(ta, reveal);
    } else if (q.type === 'fill') {
      const inp = el('input', { type: 'text', placeholder: 'Jouw antwoord…' });
      const chk = el('button', { className: 'btn primary', type: 'button', textContent: 'Controleer', onclick: () => {
        const ok = (q.blanks || []).map(norm).includes(norm(inp.value)); inp.disabled = chk.disabled = true;
        show((ok ? '✅ Correct! ' : '❌ Fout, juist: ' + (q.blanks || []).join(' / ') + '. ') + (q.explanation || ''), ok ? 'correct' : 'wrong'); award(ok ? q.points : 0);
      } });
      card.append(el('div', { className: 'row' }, inp, chk));
    } else {
      const opts = el('div', { className: 'opts' }); const ci = Number(q.correctIndex ?? q.correct ?? 0);
      (q.options || []).forEach((o, oi) => opts.append(el('button', { type: 'button', textContent: `${String.fromCharCode(65 + oi)}. ${o}`, onclick: (e) => {
        opts.querySelectorAll('button').forEach((b) => (b.disabled = true)); const ok = oi === ci;
        e.currentTarget.classList.add(ok ? 'correct' : 'wrong'); if (!ok) opts.children[ci]?.classList.add('correct');
        show((ok ? '✅ Correct! ' : '❌ Fout. ') + (q.explanation || ''), ok ? 'correct' : 'wrong'); award(ok ? q.points : 0);
      } })));
      card.append(opts);
    }
    card.append(fb);
    out.append(card);
  });
  if (qs[0] && !S.score) out.append(el('button', { className: 'btn', type: 'button', textContent: '↺ Nieuwe quiz', onclick: renderQuizConfig }));
}

/* ---------- Flashcards ---------- */
async function renderCards() {
  const w = $('cardsWrap');
  if (!S.cards.length) {
    w.textContent = ''; const b = el('button', { className: 'btn primary', type: 'button', textContent: 'Maak flashcards met AI' });
    b.onclick = async () => { b.disabled = true; b.textContent = 'Bezig…'; try { S.cards = shuffle((await api('ai', { method: 'POST', body: { mode: 'cards', id: S.cur.id } })).cards); S.cardIdx = 0; renderCards(); } catch (e) { w.append(el('p', { className: 'error', textContent: e.message })); b.disabled = false; b.textContent = 'Opnieuw proberen'; } };
    w.append(el('p', { className: 'muted', textContent: 'Genereer begrippenkaartjes uit deze samenvatting. Ze worden bewaard voor volgende keer.' }), b); return;
  }
  const c = S.cards[S.cardIdx]; w.textContent = '';
  const flip = el('div', { className: 'flip', onclick: () => flip.classList.toggle('flipped') }, el('div', { className: 'flip-inner' }, el('div', { className: 'face front', textContent: c.front }), el('div', { className: 'face back', textContent: c.back })));
  w.append(el('div', { className: 'muted small', style: 'text-align:center', textContent: `Kaart ${S.cardIdx + 1} / ${S.cards.length} · klik of spatie = omdraaien · ← → = navigeren` }), flip,
    el('div', { className: 'card-nav' }, el('button', { className: 'btn', type: 'button', textContent: '← Vorige', onclick: () => nextCard(-1) }), el('button', { className: 'btn primary', type: 'button', textContent: 'Volgende →', onclick: () => nextCard(1) }), el('button', { className: 'btn', type: 'button', textContent: 'Schudden', onclick: () => { S.cards = shuffle(S.cards); S.cardIdx = 0; renderCards(); } })));
  flip.style.minHeight = '260px'; flip.firstChild.style.minHeight = '260px';
}
function nextCard(d) { if (!S.cards.length) return; S.cardIdx = (S.cardIdx + d + S.cards.length) % S.cards.length; renderCards(); }

/* ---------- Tutor ---------- */
$('chatForm').addEventListener('submit', async (e) => {
  e.preventDefault(); const q = $('chatIn').value.trim(); if (!q) return;
  const log = $('chatLog'); log.append(el('div', { className: 'msg user', textContent: q })); $('chatIn').value = '';
  const wait = el('div', { className: 'msg bot', textContent: '…' }); log.append(wait); wait.scrollIntoView({ block: 'end' });
  try { const { text } = await api('ai', { method: 'POST', body: { mode: 'chat', id: S.cur.id, message: q, history: S.chat } }); wait.textContent = text; S.chat.push({ role: 'user', text: q }, { role: 'bot', text }); }
  catch (err) { wait.textContent = 'Fout: ' + err.message; }
  wait.scrollIntoView({ block: 'end' });
});

/* ---------- Editor ---------- */
let editing = null, previewTimer;
const PROMPT = (topic) => `Je bent een expert-docent. Schrijf een uitgebreide, goed gestructureerde samenvatting in het Nederlands over: "${topic}".\n\nRegels:\n- Markdown: # titel, ## secties, ### subsecties, bullet lists, **vet** voor kernbegrippen, \`code\` voor technische termen, tabellen voor vergelijkingen.\n- Sluit af met een tabel "Belangrijke termen".\n- Correct, bondig, examengericht, geen inleiding.\n\nOutput: enkel de Markdown-tekst.`;
async function openEditor(id) {
  showView('Edit'); editing = null;
  if (id) { try { editing = (await api('summaries/' + id)).item; } catch (e) { say(e.message, 'err'); return go('#/'); } }
  $('eHeading').textContent = editing ? 'Samenvatting bewerken' : 'Nieuwe samenvatting';
  $('eTitle').value = editing?.title || ''; $('eCourse').value = editing?.course || (S.query && S.items.some((m) => m.course === S.query) ? S.query : '');
  $('eFormat').value = editing?.format || 'markdown'; $('eContent').value = editing?.content || ''; $('eMsg').textContent = '';
  updatePreview(); $('eTitle').focus();
}
function updatePreview() {
  const rec = { format: $('eFormat').value, content: $('eContent').value };
  $('eWords').textContent = (rec.content.match(/\S+/g) || []).length + ' woorden';
  try { renderInto($('ePreview'), rec); } catch (e) { $('ePreview').textContent = e.message; }
}
$('eContent').addEventListener('input', () => { clearTimeout(previewTimer); previewTimer = setTimeout(updatePreview, 250); });
$('eFormat').addEventListener('change', updatePreview);
$('ePrompt').onclick = async () => { await navigator.clipboard.writeText(PROMPT($('eTitle').value.trim() || '[onderwerp]')); $('eMsg').textContent = 'Prompt gekopieerd ✔'; };
$('eCancel').onclick = () => (editing ? go('#/s/' + editing.id) : go('#/'));
$('eSave').onclick = async () => {
  const body = { title: $('eTitle').value, course: $('eCourse').value, format: $('eFormat').value, content: $('eContent').value };
  if (!body.title.trim() || !body.content.trim()) { $('eMsg').textContent = 'Titel en inhoud zijn verplicht.'; return; }
  $('eSave').disabled = true;
  try {
    const res = editing ? await api('summaries/' + editing.id, { method: 'PUT', body }) : await api('summaries', { method: 'POST', body });
    await loadItems(); go('#/s/' + res.item.id); say('Opgeslagen', 'ok');
  } catch (e) { $('eMsg').textContent = e.message; }
  $('eSave').disabled = false;
};
window.addEventListener('beforeunload', (e) => { if (!$('viewEdit').classList.contains('hidden') && $('eContent').value !== (editing?.content || '')) { e.preventDefault(); e.returnValue = ''; } });

/* ---------- Import uit GitHub Gists (eenmalig) ---------- */
const MARKER = '[Samenvattingen]';
const FILES = { 'samenvatting.md': 'markdown', 'samenvatting.txt': 'text', 'samenvatting.json': 'json', 'samenvatting.js': 'javascript' };
$('btnImport').onclick = () => { $('moreMenu').classList.add('hidden'); $('importLog').textContent = ''; $('importDlg').showModal(); };
$('importGo').onclick = async () => {
  const token = $('importToken').value.trim(), log = $('importLog'); if (!token) return (log.textContent = 'Vul een token in.');
  const gh = async (path) => { const r = await fetch('https://api.github.com' + path, { headers: { Authorization: 'Bearer ' + token, Accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error('GitHub: ' + r.status + ' ' + (r.status === 401 ? '(token ongeldig)' : '')); return r.json(); };
  $('importGo').disabled = true;
  try {
    log.textContent = 'Gists ophalen…'; const gists = [];
    for (let p = 1; p <= 10; p++) { const d = await gh('/gists?per_page=100&page=' + p); gists.push(...d); if (d.length < 100) break; }
    const mine = gists.filter((g) => typeof g.description === 'string' && g.description.includes(MARKER));
    const items = [];
    for (const [i, g] of mine.entries()) {
      log.textContent = `Samenvatting ${i + 1} van ${mine.length} lezen…`;
      const full = await gh('/gists/' + g.id); const fname = Object.keys(FILES).find((f) => full.files?.[f]) || Object.keys(full.files || {})[0];
      if (!fname || typeof full.files[fname].content !== 'string') continue;
      const gm = /\[\[group:([^\]]*)\]\]/.exec(g.description); let course = ''; try { course = gm ? decodeURIComponent(gm[1]) : ''; } catch { course = gm?.[1] || ''; }
      const title = g.description.replace(MARKER, '').replace(/\s*\[\[group:[^\]]*\]\]\s*$/, '').trim() || 'Ongetiteld';
      items.push({ title, course, format: FILES[fname] || 'markdown', content: full.files[fname].content, created: g.created_at, updated: g.updated_at });
    }
    let added = 0, skipped = 0;
    for (let i = 0; i < items.length; i += 10) { log.textContent = `Opslaan… ${i}/${items.length}`; const r = await api('import', { method: 'POST', body: { items: items.slice(i, i + 10) } }); added += r.added; skipped += r.skipped; }
    log.textContent = `Klaar: ${added} toegevoegd, ${skipped} overgeslagen (bestonden al).`; $('importToken').value = '';
    await loadItems(); renderHome();
  } catch (e) { log.textContent = 'Mislukt: ' + e.message; }
  $('importGo').disabled = false;
};

/* ---------- Vaste samenvattingen uit de repo (seed/) ---------- */
$('btnMore').onclick = (e) => { e.stopPropagation(); $('moreMenu').classList.toggle('hidden'); };
document.addEventListener('click', (e) => { if (!e.target.closest('#moreMenu')) $('moreMenu').classList.add('hidden'); });
$('btnSeed').onclick = async () => {
  $('moreMenu').classList.add('hidden');
  const st = $('status'), b = $('btnSeed'); b.disabled = true; st.textContent = 'Samenvattingen laden…';
  try {
    const r = await api('seed', { method: 'POST', body: {} });
    st.textContent = `Klaar: ${r.added} toegevoegd, ${r.updated} bijgewerkt, ${r.same} ongewijzigd, ${r.retagged} kregen een vak.`;
    await loadItems(); renderHome();
  } catch (e) { st.textContent = 'Mislukt: ' + e.message; }
  b.disabled = false;
};

boot();

/* ---------- Zoom (A- / A+) ---------- */
(function () {
  const get = () => Math.min(1.8, Math.max(0.7, parseFloat(localStorage.getItem('sv_zoom') || '1') || 1));
  const apply = () => { const z = String(get()); const d = document.getElementById('doc'); if (d && d.style.zoom !== z) d.style.zoom = z; const l = document.getElementById('zLabel'); const t = Math.round(get() * 100) + '%'; if (l && l.textContent !== t) l.textContent = t; };
  const set = (v) => { localStorage.setItem('sv_zoom', String(Math.round(v * 10) / 10)); apply(); };
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#zIn, #zOut, #zLabel');
    if (!b) return;
    if (b.id === 'zIn') set(get() + 0.1); else if (b.id === 'zOut') set(get() - 0.1); else set(1);
  });
  new MutationObserver(apply).observe(document.body, { childList: true, subtree: true });
  apply();
})();
