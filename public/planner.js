/* Planning-tab: weekweergave, afvinken, eigen items, links naar samenvattingen */
'use strict';

const PL_COURSES = {
  SMD: { n: 'SMD', full: 'Software Modeling' },
  APP: { n: 'AppSec', full: 'Application Security' },
  MAR: { n: 'Mobile & AR', full: 'Mobile & AR' },
  AI: { n: 'AI.NET', full: 'AI.NET' },
  SE: { n: 'Software Eng.', full: 'Software Engineering' },
  CS: { n: 'Comm Skills 3', full: 'Communication Skills 3' },
  ALG: { n: 'Algemeen', full: '' },
};
const PL_START = '2026-12-22', PL_END = '2027-01-13';
// Niet beschikbaar: 'from' = vanaf dit uur, 'all' = hele dag
const PL_BUSY = { '2026-12-24': { from: '17:00' }, '2026-12-25': { all: true }, '2026-12-31': { from: '15:00' }, '2027-01-01': { all: true } };
const PL_DAYS = ['zondag', 'maandag', 'dinsdag', 'woensdag', 'donderdag', 'vrijdag', 'zaterdag'];
const PL_MONTHS = ['jan', 'feb', 'mrt', 'apr', 'mei', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'];
const iso = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const toDate = (s) => new Date(s + 'T12:00:00');
const addDays = (s, n) => { const d = toDate(s); d.setDate(d.getDate() + n); return iso(d); };
const dLabel = (s) => { const d = toDate(s); return `${PL_DAYS[d.getDay()]} ${d.getDate()} ${PL_MONTHS[d.getMonth()]}`; };
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);

function defaultPlan() {
  let n = 0;
  const L = (code, k, h) => ({ c: PL_COURSES[code].full, k, h });
  const P = (d, t, e, c, x, l, extra) => ({ id: 'd' + ++n, d, t, e, c, x, l: l || null, done: false, ...extra });
  const X = (d, c, x) => P(d, '', '', c, x, null, { exam: true });
  const A = '2026-12-', B = '2027-01-';
  return [
    P(A + '22', '15:00', '17:00', 'SMD', 'Lees eerst hoe het examen in elkaar zit (deel 1: 40 punten, deel 2: 60 punten)', L('SMD', 'Examenverloop', 'Basis')),
    P(A + '22', '17:15', '18:30', 'SMD', 'Examenaanpak: plan voor 3 uur. Open StarUML en Visual Paradigm en test of alles werkt', L('SMD', 'Examenaanpak', 'Plan voor 3 uur')),
    P(A + '22', '19:30', '21:00', 'SMD', 'Hoofdstukken A3 tot A5: prototyping, website of web app, MoSCoW', L('SMD', 'Hoofdstukken', 'Prototyping')),

    P(A + '23', '09:00', '12:00', 'SMD', 'A6 tot B4: niet-functionele eisen, decision matrix, supertype en subtype', L('SMD', 'Hoofdstukken', 'Niet-functionele')),
    P(A + '23', '13:30', '16:30', 'SMD', 'ERD-oefening 1: CineMax. Maak hem zelf in StarUML en vergelijk dan', L('SMD', 'ERD-oefeningen', 'CineMax')),
    P(A + '23', '19:00', '20:30', 'APP', 'SDLC en pentest-methodologie (OWASP WSTG)', L('APP', 'SDLC', 'SDLC')),

    P(A + '24', '09:00', '12:00', 'SMD', 'C1 en C2: objectgericht modelleren en class diagram', L('SMD', 'Hoofdstukken', 'Objectgericht')),
    P(A + '24', '13:00', '16:00', 'SMD', 'ERD-oefening 2: Airline', L('SMD', 'ERD-oefeningen', 'Airline')),
    P(A + '24', '16:00', '16:30', 'ALG', 'Korte terugblik: wat zit er nog niet in je hoofd? Schrijf het op. Vanaf 17u ben je vrij 🎄'),

    P(A + '26', '09:00', '12:00', 'SMD', 'Use case diagram en sequence diagram oefenen', L('SMD', 'UML-oefeningen', 'Use case')),
    P(A + '26', '13:30', '16:30', 'SMD', 'ERD-oefening 3: Gym', L('SMD', 'ERD-oefeningen', 'Gym')),
    P(A + '26', '19:00', '20:30', 'APP', 'OWASP deel 1: SQLi, command injection, path traversal, information disclosure', L('APP', 'Kwetsbaarheden', 'SQL Injection')),

    P(A + '27', '09:00', '12:00', 'SMD', 'GRASP en DDD: schendingen herkennen, en van class diagram naar Java (C5)', L('SMD', 'UML-oefeningen', 'GRASP')),
    P(A + '27', '13:30', '16:30', 'MAR', 'Flutter: widgets, stateless/stateful, Firebase', L('MAR', 'Flutter', 'Basiswidgets')),
    P(A + '27', '19:00', '20:30', 'APP', 'OWASP deel 2: authenticatie, access control, XSS, file upload', L('APP', 'Kwetsbaarheden', 'Authentication')),

    P(A + '28', '09:00', '12:00', 'SMD', 'ERD-oefening 4: Academia Universalis (de moeilijkste, hou je tijd bij)', L('SMD', 'ERD-oefeningen', 'Academia')),
    P(A + '28', '13:30', '16:30', 'MAR', 'Unity en Vuforia: soorten tracking, de workshops, deploy naar Android', L('MAR', 'Unity', 'Soorten AR-tracking')),
    P(A + '28', '19:00', '20:30', 'APP', 'OWASP deel 3: SSRF, CSRF, clickjacking en de snelle herkenning', L('APP', 'Kwetsbaarheden', 'Server-Side Request')),

    P(A + '29', '09:00', '12:00', 'APP', 'SQLi dieper, CVSS-metrics en OWASP risk rating', L('APP', 'Aanvullingen', 'CVSS')),
    P(A + '29', '13:30', '16:30', 'MAR', 'Defuse AR: intro van 1 minuut, architectuur, Flutter- en Unity-kant', L('MAR', 'Defuse', 'Wat is Defuse')),
    P(A + '29', '19:00', '20:30', 'AI', 'Challenge 2: conversationeel vs transactioneel en de Extra Requirements', L('AI', 'Chatbot', 'Extra Requirements')),

    P(A + '30', '09:00', '12:00', 'SMD', 'PROEFEXAMEN van 3 uur: deel 1 uit je hoofd, deel 2 ERD + UML in de tools', L('SMD', 'Examenaanpak', 'Plan voor 3 uur')),
    P(A + '30', '13:30', '15:30', 'SMD', 'Proefexamen nakijken met het puntenschema en je fouten noteren', L('SMD', 'Examenaanpak', 'ERD: zo wordt')),
    P(A + '30', '15:30', '17:00', 'MAR', 'Defuse AR: examenvragen en antwoorden. Test ook je laptop met Unity + VS Code', L('MAR', 'Defuse', 'Examenvragen')),
    P(A + '30', '19:00', '20:30', 'APP', 'Rapportering: waarom en hoe, en test jezelf', L('APP', 'Aanvullingen', 'Test jezelf')),

    P(A + '31', '09:00', '09:30', 'MAR', '⚠ DEADLINE vandaag 23:59: check dat de 2 filmpjes geüpload zijn', null, { urgent: true }),
    P(A + '31', '09:30', '12:00', 'AI', 'ScoutsUitleen Bot: architectuur, database en de 9 tools', L('AI', 'ScoutsUitleen', 'Architectuur')),
    P(A + '31', '12:45', '14:45', 'SE', 'Architecture: DDD en Clean Architecture', L('SE', 'Architecture', 'Domain-Driven')),

    P(B + '02', '09:00', '12:00', 'SE', 'Architecture: slices, RabbitMQ, file storage en de examenvallen', L('SE', 'Architecture', 'Horizontale')),
    P(B + '02', '13:30', '16:30', 'SE', 'CI/CD en Project Management', L('SE', 'CI/CD', 'CI/CD')),
    P(B + '02', '19:00', '20:30', 'SMD', 'Je fouten uit het proefexamen herhalen (de meest gemaakte fouten)', L('SMD', 'Examenaanpak', 'De meest gemaakte fouten')),

    P(B + '03', '09:00', '12:00', 'AI', 'ScoutsUitleen: instructies, adaptive cards, examenvragen, demo-scenario', L('AI', 'ScoutsUitleen', 'Examenvragen')),
    P(B + '03', '13:30', '15:30', 'SE', 'Mijn project Grafiekje + examenvragen', L('SE', 'Grafiekje', 'Examenvragen')),
    P(B + '03', '16:00', '17:30', 'APP', 'Herhaling: snelle herkenning van kwetsbaarheden en CVSS', L('APP', 'Kwetsbaarheden', 'Snelle herkenning')),
    P(B + '03', '19:00', '20:30', 'CS', 'SMART goal schrijven. Zelf doen, 1 pagina PDF, dit moet uiterlijk 5/1 ingediend zijn'),

    P(B + '04', '07:00', '08:00', 'MAR', 'Laatste check: Defuse-intro, laptop opgeladen, Unity + VS Code klaar', L('MAR', 'Defuse', 'Wat is Defuse')),
    X(B + '04', 'MAR', 'EXAMEN Mobile & AR (8u tot 17u, jouw teamslot, G E005/E006)'),
    P(B + '04', '19:00', '20:00', 'CS', 'SMART goal nalezen en indienen (deadline 5/1)'),
    P(B + '04', '20:00', '21:30', 'SMD', 'Laatste ronde: examenverloop en ERD-checklist', L('SMD', 'Examenaanpak', 'Eigen checklist')),

    P(B + '05', '07:00', '07:45', 'SMD', 'Enkel de ERD-checklist lezen. Niets nieuws meer leren', L('SMD', 'Examenaanpak', 'Eigen checklist')),
    P(B + '05', '08:00', '11:00', 'SMD', 'EXAMEN SMD (3u, Proctorio, G B202/B203)', null, { exam: true }),
    P(B + '05', '11:15', '12:00', 'APP', 'Snelle herkenning OWASP en CVSS-metrics lezen', L('APP', 'Kwetsbaarheden', 'Snelle herkenning')),
    P(B + '05', '12:00', '14:00', 'APP', 'EXAMEN AppSec (Canvas-quiz, G B202/B203, check je exacte uur)', null, { exam: true }),
    P(B + '05', '19:00', '21:00', 'AI', 'Hardop oefenen: leg je bot uit tegenover de Extra Requirements', L('AI', 'Chatbot', 'Extra Requirements')),

    P(B + '06', '08:00', '10:00', 'AI', 'Demo-scenario en examenvragen hardop doorlopen', L('AI', 'ScoutsUitleen', 'Demo-scenario')),
    X(B + '06', 'AI', 'EXAMEN AI.NET (mondeling, G F214, check je uur en pas je studieblokken aan)'),
    P(B + '06', '14:00', '17:00', 'SE', 'Oefen: trek 3 vragen (Architecture, CI/CD, PM), 30 min op papier, dan 10 min uitleggen', L('SE', 'Architecture', 'Examenvallen')),
    P(B + '06', '19:00', '21:00', 'SE', 'Mijn project Grafiekje: jouw bijdrage en examenvragen', L('SE', 'Grafiekje', 'Examenvragen')),

    P(B + '07', '07:30', '09:00', 'SE', 'Laatste blik op de examenvallen van CI/CD en Project Management', L('SE', 'CI/CD', 'Examenvallen')),
    X(B + '07', 'SE', 'EXAMEN Software Engineering (mondeling, G F213/F214, check je uur)'),
    P(B + '07', '14:00', '16:30', 'CS', 'Start Comm Skills: leren, coachen en leiderschap (week 4 tot 6)', L('CS', 'Leren, coachen', 'Week 4a')),

    P(B + '08', '09:00', '12:00', 'CS', 'Debat, crisiscommunicatie en week 8 (week 7 tot 9)', L('CS', 'Debat', 'Week 7')),
    P(B + '08', '13:30', '16:00', 'CS', 'Leren, coachen en leiderschap herhalen (week 4 tot 6)', L('CS', 'Leren, coachen', 'Week 5a')),
    P(B + '08', '19:00', '20:00', 'CS', 'Evaluatie van het vak: wat wordt er precies gevraagd?', L('CS', 'Debat', 'Evaluatie')),

    P(B + '09', '09:00', '12:00', 'CS', 'Formeel en academisch schrijven + extra voorbeelden', L('CS', 'Debat', 'Formeel')),
    P(B + '09', '13:30', '15:30', 'CS', 'CV, cover letter en e-portfolio afwerken en indienen (moet vóór het examen)', L('CS', 'Debat', 'Week 8b')),
    P(B + '09', '16:00', '17:30', 'CS', 'Spiekbriefje A4: kies eerst wat erop komt (voor- en achterkant)', L('CS', 'Spiekbriefje', 'Voorkant')),

    P(B + '10', '10:00', '12:00', 'CS', 'Spiekbriefje met de hand schrijven (voor en achter)', L('CS', 'Spiekbriefje', 'Zo gebruik')),
    P(B + '10', '14:00', '16:00', 'CS', 'Hardop oefenen: 10 min voorbereiden op papier, 10 min antwoorden'),

    P(B + '11', '10:00', '12:00', 'CS', 'Laatste herhaling: alle weken snel doorlopen en spiekbriefje checken', L('CS', 'Spiekbriefje', 'Voorkant')),
    P(B + '11', '16:00', '16:15', 'ALG', 'Leg je ID-kaart, pennen en spiekbriefje klaar'),

    P(B + '12', '08:00', '09:00', 'CS', 'Rustige herhaling van je spiekbriefje'),
    X(B + '12', 'CS', 'EXAMEN Comm Skills 3 (als jouw tijdslot op 12/1 valt, G B202, ID meebrengen)'),
    X(B + '13', 'CS', 'EXAMEN Comm Skills 3 (als jouw tijdslot op 13/1 valt, G B202, ID meebrengen)'),
  ];
}

/* ---------- Opslag ---------- */
const PL = { items: null, week: 0, hideDone: false, heads: {}, saveT: null };
const PL_KEY = 'sv_plan_v1';
async function plLoad() {
  if (PL.items) return;
  let items = null;
  try { const r = await api('plan'); if (r.plan && Array.isArray(r.plan.items)) items = r.plan.items; } catch {}
  if (!items) { try { items = JSON.parse(localStorage.getItem(PL_KEY) || 'null')?.items; } catch {} }
  PL.items = Array.isArray(items) && items.length ? items : defaultPlan();
  const wk = localStorage.getItem('sv_planweek');
  PL.week = wk != null ? +wk : plWeekIndexOf(iso(new Date()));
}
function plSave() {
  localStorage.setItem(PL_KEY, JSON.stringify({ items: PL.items }));
  clearTimeout(PL.saveT);
  PL.saveT = setTimeout(() => api('plan', { method: 'PUT', body: { items: PL.items } }).catch(() => say('Planning enkel lokaal bewaard', 'err')), 500);
}

/* ---------- Weken ---------- */
const PL_WEEKS = (() => {
  const w = []; let s = '2026-12-21';
  while (s <= PL_END) { w.push({ start: s, end: addDays(s, 6) }); s = addDays(s, 7); }
  return w;
})();
function plWeekIndexOf(d) {
  if (d < PL_START) return 0; if (d > PL_END) return PL_WEEKS.length - 1;
  return PL_WEEKS.findIndex((w) => d >= w.start && d <= w.end);
}
const wkLabel = (w) => { const a = toDate(w.start < PL_START ? PL_START : w.start), b = toDate(w.end > PL_END ? PL_END : w.end); return `${a.getDate()} ${PL_MONTHS[a.getMonth()]} – ${b.getDate()} ${PL_MONTHS[b.getMonth()]}`; };

/* ---------- Links ---------- */
function plResolve(l) {
  if (!l) return null;
  if (l.id && S.items.find((m) => m.id === l.id)) return l.id;
  const c = (l.c || '').toLowerCase(), k = (l.k || '').toLowerCase();
  const m = S.items.find((m) => (m.course || '').toLowerCase().includes(c) && m.title.toLowerCase().includes(k));
  return m ? m.id : null;
}
function plOpen(l) {
  const id = plResolve(l);
  if (!id) return say('Samenvatting niet gevonden. Kies in ⋯ Meer "Nieuwe samenvattingen ophalen".', 'err');
  S.pendingAnchor = l.h || null;
  const target = '#/s/' + id;
  if (location.hash === target) openSummary(id); else go(target);
}
function applyAnchor() {
  const h = S.pendingAnchor; S.pendingAnchor = null; if (!h) return;
  const q = h.toLowerCase();
  const node = [...$('doc').querySelectorAll('h1,h2,h3,summary')].find((x) => x.textContent.toLowerCase().includes(q));
  if (!node) return;
  for (let p = node.closest('details'); p; p = p.parentElement && p.parentElement.closest('details')) p.open = true;
  setTimeout(() => { node.scrollIntoView({ behavior: 'smooth', block: 'start' }); node.classList.add('flash'); setTimeout(() => node.classList.remove('flash'), 2600); }, 150);
}

/* ---------- Weergave ---------- */
async function showPlan() {
  showView('Plan'); $('crumb').textContent = 'Planning';
  await plLoad(); renderPlan();
}
function plStats(list) { const w = list.filter((i) => !i.exam); return { total: w.length, done: w.filter((i) => i.done).length }; }
function renderPlan() {
  const box = $('planBox'); box.textContent = '';
  const today = iso(new Date());
  const all = PL.items;
  const st = plStats(all);
  const nextExam = all.filter((i) => i.exam && i.d >= today).sort((a, b) => a.d.localeCompare(b.d))[0];
  const days = nextExam ? Math.round((toDate(nextExam.d) - toDate(today)) / 864e5) : null;
  const sub = nextExam ? (days === 0 ? 'Vandaag is er een examen. Succes!' : `Nog ${days} dag${days === 1 ? '' : 'en'} tot je volgende examen (${dLabel(nextExam.d)}).`) : 'Alle examens zijn voorbij. 🎉';
  box.append(el('div', { className: 'hero' }, el('h2', { textContent: '📅 Studieplanning' }), el('p', { className: 'muted', textContent: sub })));

  const pct = st.total ? Math.round((st.done / st.total) * 100) : 0;
  box.append(el('div', { className: 'plan-total' }, el('b', { textContent: `${st.done} / ${st.total} blokken klaar (${pct}%)` }), el('div', { className: 'bar' }, el('i', { style: `width:${pct}%` }))));

  // week-navigatie
  const nav = el('div', { className: 'plan-nav' });
  nav.append(el('button', { className: 'btn', textContent: '‹', title: 'Vorige week', disabled: PL.week === 0, onclick: () => setWeek(PL.week - 1) }));
  const pills = el('div', { className: 'plan-pills' });
  PL_WEEKS.forEach((w, i) => {
    const s = plStats(all.filter((x) => x.d >= w.start && x.d <= w.end));
    pills.append(el('button', { className: 'chip' + (i === PL.week ? ' active' : ''), onclick: () => setWeek(i) }, el('b', { textContent: 'Week ' + (i + 1) }), el('span', { className: 'small', textContent: ' · ' + wkLabel(w) }), el('span', { className: 'small', textContent: s.total ? ` · ${s.done}/${s.total}` : '' })));
  });
  nav.append(pills);
  nav.append(el('button', { className: 'btn', textContent: '›', title: 'Volgende week', disabled: PL.week === PL_WEEKS.length - 1, onclick: () => setWeek(PL.week + 1) }));
  nav.append(el('button', { className: 'btn', textContent: 'Vandaag', onclick: () => setWeek(plWeekIndexOf(today), today) }));
  box.append(nav);

  const opts = el('div', { className: 'row gap plan-opts' },
    el('label', { className: 'small' }, el('input', { type: 'checkbox', checked: PL.hideDone, onchange: (e) => { PL.hideDone = e.target.checked; renderPlan(); } }), ' Verberg afgevinkte'),
    el('button', { className: 'btn small-btn', textContent: '＋ Item toevoegen', onclick: () => planDialog(null, today >= PL_START && today <= PL_END ? today : PL_START) }),
    el('button', { className: 'btn small-btn', textContent: 'Standaardplanning terugzetten', onclick: () => { if (confirm('Je eigen wijzigingen en vinkjes gaan verloren. Doorgaan?')) { PL.items = defaultPlan(); plSave(); renderPlan(); } } }));
  box.append(opts);

  const w = PL_WEEKS[PL.week];
  const grid = el('div', { className: 'plan-days' });
  for (let d = w.start < PL_START ? PL_START : w.start; d <= w.end && d <= PL_END; d = addDays(d, 1)) grid.append(dayCard(d, today));
  box.append(grid);
}
function setWeek(i, scrollTo) { PL.week = i; localStorage.setItem('sv_planweek', i); renderPlan(); if (scrollTo) setTimeout(() => document.getElementById('pd-' + scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50); else window.scrollTo(0, 0); }

function dayCard(d, today) {
  const busy = PL_BUSY[d];
  let items = PL.items.filter((i) => i.d === d).sort((a, b) => (a.t || '').localeCompare(b.t || '') || a.id.localeCompare(b.id));
  const hasExam = items.some((i) => i.exam);
  const card = el('section', { className: 'plan-day' + (d === today ? ' today' : '') + (hasExam ? ' examday' : '') + (busy && busy.all ? ' off' : ''), id: 'pd-' + d });
  const head = el('div', { className: 'pd-head' }, el('h3', { textContent: cap(dLabel(d)) }));
  if (d === today) head.append(el('span', { className: 'badge', textContent: 'Vandaag' }));
  if (hasExam) head.append(el('span', { className: 'badge exam', textContent: 'Examen' }));
  const s = plStats(items);
  if (s.total) head.append(el('span', { className: 'muted small pd-count', textContent: `${s.done}/${s.total}` }));
  head.append(el('button', { className: 'btn icon small-btn', textContent: '＋', title: 'Item toevoegen op deze dag', onclick: () => planDialog(null, d) }));
  card.append(head);
  if (busy) card.append(el('div', { className: 'pd-busy', textContent: busy.all ? '🚫 Niet beschikbaar (hele dag)' : `🚫 Niet beschikbaar vanaf ${busy.from.replace(':00', 'u')}` }));
  if (PL.hideDone) items = items.filter((i) => !i.done);
  if (!items.length && !(busy && busy.all)) card.append(el('p', { className: 'muted small', textContent: 'Niets gepland.' }));
  for (const it of items) card.append(itemRow(it));
  return card;
}
function itemRow(it) {
  const c = PL_COURSES[it.c] || PL_COURSES.ALG;
  const row = el('div', { className: 'pi c-' + it.c + (it.done ? ' done' : '') + (it.exam ? ' exam' : '') + (it.urgent ? ' urgent' : '') });
  if (it.exam) row.append(el('span', { className: 'pi-ex', textContent: '🎓' }));
  else row.append(el('input', { type: 'checkbox', className: 'pi-chk', checked: !!it.done, onchange: (e) => { it.done = e.target.checked; plSave(); renderPlan(); } }));
  const time = it.t ? (it.e ? `${it.t}–${it.e}` : it.t) : 'hele dag';
  const main = el('div', { className: 'pi-main' }, el('div', { className: 'pi-top' }, el('span', { className: 'pi-time', textContent: time }), el('span', { className: 'pi-course', textContent: c.n })), el('div', { className: 'pi-text', textContent: it.x }));
  row.append(main);
  const acts = el('div', { className: 'pi-acts' });
  if (it.l) acts.append(el('button', { className: 'btn small-btn', textContent: '📖 Open', title: it.l.h ? 'Naar: ' + it.l.h : 'Open samenvatting', onclick: () => plOpen(it.l) }));
  acts.append(el('button', { className: 'btn small-btn icon', textContent: '✎', title: 'Aanpassen', onclick: () => planDialog(it) }));
  acts.append(el('button', { className: 'btn small-btn icon', textContent: '✕', title: 'Verwijderen', onclick: () => { if (confirm('Dit item verwijderen?')) { PL.items = PL.items.filter((x) => x !== it); plSave(); renderPlan(); } } }));
  row.append(acts);
  return row;
}

/* ---------- Dialoog ---------- */
async function headingsOf(id) {
  if (PL.heads[id]) return PL.heads[id];
  try {
    const rec = (await api('summaries/' + id)).item;
    const t = typeof rec.content === 'string' ? rec.content : '';
    PL.heads[id] = [...t.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => m[1].replace(/[*`]/g, '').trim());
  } catch { PL.heads[id] = []; }
  return PL.heads[id];
}
function planDialog(it, date) {
  const isNew = !it;
  const cur = it || { id: 'u' + Date.now().toString(36), d: date || PL_START, t: '', e: '', c: 'ALG', x: '', l: null, done: false };
  const dlg = $('planDlg'); const f = $('planForm'); f.textContent = '';
  const inp = (type, v, ph) => el('input', { type, value: v || '', placeholder: ph || '' });
  const fDate = inp('date', cur.d); fDate.min = PL_START; fDate.max = PL_END;
  const fT = inp('time', cur.t), fE = inp('time', cur.e);
  const fC = el('select', {}, ...Object.entries(PL_COURSES).map(([k, v]) => el('option', { value: k, textContent: v.n, selected: k === cur.c })));
  const fX = el('textarea', { rows: 3, placeholder: 'Wat ga je doen?', value: cur.x });
  const fS = el('select', {}, el('option', { value: '', textContent: '— geen link —' }), ...[...S.items].sort((a, b) => a.title.localeCompare(b.title, 'nl')).map((m) => el('option', { value: m.id, textContent: m.title })));
  const fH = el('select', {}); fH.append(el('option', { value: '', textContent: '— begin van de samenvatting —' }));
  const warn = el('p', { className: 'small error' });
  const checkBusy = () => {
    const b = PL_BUSY[fDate.value]; warn.textContent = '';
    if (!b) return;
    if (b.all) warn.textContent = '⚠ Je bent die dag niet beschikbaar.';
    else if (fT.value && (fT.value >= b.from || (fE.value && fE.value > b.from))) warn.textContent = `⚠ Je bent die dag niet beschikbaar vanaf ${b.from}.`;
  };
  [fDate, fT, fE].forEach((x) => x.addEventListener('input', checkBusy));
  const fillHeads = async (id, keep) => {
    fH.textContent = ''; fH.append(el('option', { value: '', textContent: '— begin van de samenvatting —' }));
    if (!id) return;
    const hs = await headingsOf(id);
    for (const h of hs) fH.append(el('option', { value: h, textContent: h }));
    if (keep) { const m = hs.find((h) => h.toLowerCase().includes(keep.toLowerCase())); if (m) fH.value = m; }
  };
  const curId = plResolve(cur.l);
  if (curId) { fS.value = curId; fillHeads(curId, cur.l.h); }
  fS.onchange = () => fillHeads(fS.value);
  const lab = (t, n) => el('label', {}, t, n);
  f.append(el('h3', { textContent: isNew ? 'Item toevoegen' : 'Item aanpassen' }),
    el('div', { className: 'form-grid' }, lab('Dag', fDate), lab('Van', fT), lab('Tot', fE), lab('Vak', fC)),
    warn, lab('Wat ga je doen?', fX), lab('Link naar samenvatting', fS), lab('Naar welk deel?', fH),
    el('div', { className: 'row gap' },
      el('button', { className: 'btn primary', type: 'button', textContent: 'Opslaan', onclick: () => {
        if (!fX.value.trim()) { fX.focus(); return; }
        cur.d = fDate.value || cur.d; cur.t = fT.value; cur.e = fE.value; cur.c = fC.value; cur.x = fX.value.trim();
        const sm = S.items.find((m) => m.id === fS.value);
        cur.l = sm ? { id: sm.id, c: sm.course || '', k: shortTitle(sm), h: fH.value || '' } : null;
        if (isNew) PL.items.push(cur);
        plSave(); dlg.close();
        PL.week = plWeekIndexOf(cur.d); localStorage.setItem('sv_planweek', PL.week); renderPlan();
      } }),
      el('button', { className: 'btn', type: 'button', textContent: 'Annuleren', onclick: () => dlg.close() })));
  checkBusy(); dlg.showModal();
}

$('btnPlan').onclick = () => go('#/plan');
