/* Oefenpagina: interactieve diagramoefeningen (use case, ERD, class, sequence, MVC).
   Data staat in oefen-data-*.js en registreert zich met OEF.add(). Elke situatie heeft altijd
   twee modi: "Uitleg" (stap voor stap) en "Teken zelf" (enkel het verhaaltje + "Toon antwoord"). */
(function () {
  'use strict';
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const TYPES = [];
  window.OEF = { types: TYPES, add: (t) => TYPES.push(t) };

  /* ---------- SVG-hulpjes ---------- */
  function T(x, y, s, o) {
    o = o || {};
    const lines = String(s).split('|');
    const lh = (o.s || 13) + 3;
    return lines.map((ln, i) =>
      `<text x="${x}" y="${(y + (i - (o.mid ? (lines.length - 1) / 2 : 0)) * lh).toFixed(1)}" text-anchor="${o.a || 'middle'}" class="tx${o.c ? ' ' + o.c : ''}${o.h ? ' hl' : ''}" font-size="${o.s || 13}"${o.i ? ' style="font-style:italic"' : ''}${o.b ? ' font-weight="700"' : ''}>${esc(ln)}</text>`).join('');
  }
  const pts = (a) => a.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
  const L = (x1, y1, x2, y2, c) => `<line class="ln${c ? ' ' + c : ''}" x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>`;
  function head(kind, x, y, ang) {
    const c = Math.cos(ang), s = Math.sin(ang);
    const P = (d, w) => [x - c * d - s * w, y - s * d + c * w];
    if (kind === 'fill') return `<polygon class="hd" points="${pts([[x, y], P(13, 5.5), P(13, -5.5)])}"/>`;
    if (kind === 'open') return `<polyline class="ln" points="${pts([P(12, 6.5), [x, y], P(12, -6.5)])}"/>`;
    if (kind === 'tri') return `<polygon class="ln wh" points="${pts([[x, y], P(16, 8.5), P(16, -8.5)])}"/>`;
    if (kind === 'dia') return `<polygon class="ln dk" points="${pts([[x, y], P(9, 6), P(18, 0), P(9, -6)])}"/>`;
    if (kind === 'diaO') return `<polygon class="ln wh" points="${pts([[x, y], P(9, 6), P(18, 0), P(9, -6)])}"/>`;
    return '';
  }

  /* ---------- Sequence diagram ---------- */
  function seqSVG(spec, upto, all) {
    const A = spec.actors, GAP = spec.gap || 150, X0 = 120, RH = 50, Y0 = 118;
    const ax = {}; A.forEach((a, i) => { ax[a.id] = X0 + i * GAP; });
    const y = (r) => Y0 + r * RH;
    const items = [];
    spec.steps.forEach((s, k) => (s.items || []).forEach((it) => items.push(Object.assign({}, it, { k: k + 1 }))));
    const vis = (k) => k <= upto;
    const cur = (k) => (!all && k === upto ? ' cur' : '');
    const maxR = Math.max.apply(null, items.map((i) => (i.r2 != null ? i.r2 : i.r != null ? i.r : 0)).concat([1]));
    const H = Math.round(y(maxR) + 50);
    let W = X0 * 2 + (A.length - 1) * GAP;
    items.forEach((i) => { if (i.t === 'frame') W = Math.max(W, ax[i.to] + (i.padR != null ? i.padR : (i.pad == null ? 60 : i.pad)) + 30); });
    const bars = items.filter((i) => i.t === 'act');
    const birth = {};
    items.forEach((i) => { if (i.t === 'msg' && i.type === 'create') birth[i.to] = i; });
    const off = (a, r, dir) => (bars.some((b) => b.a === a && r >= b.r1 - 0.01 && r <= b.r2 + 0.01 && vis(b.k)) ? 5 * dir : 0);
    const frames = [], lifes = [], barsS = [], heads = [], msgs = [], ftx = [];

    A.forEach((a) => {
      const cx = ax[a.id];
      const b = birth[a.id];
      const k = b ? b.k : (a.k || 1);
      if (!vis(k)) return;
      const cl = cur(k);
      let top, bottom;
      if (b) { top = y(b.r) - 17; bottom = top + 34; }
      else if (a.kind === 'actor') { top = 14; bottom = 84; }
      else { top = 22; bottom = 58; }
      const des = items.find((i) => i.t === 'x' && i.a === a.id && vis(i.k));
      lifes.push(`<g class="it"><line class="ln ds" x1="${cx}" y1="${bottom}" x2="${cx}" y2="${des ? y(des.r) : H - 24}"/></g>`);
      if (a.kind === 'actor' && !b) {
        heads.push(`<g class="it${cl}"><circle class="ln" cx="${cx}" cy="${top + 9}" r="8"/>${L(cx, top + 17, cx, top + 38)}${L(cx - 13, top + 25, cx + 13, top + 25)}${L(cx, top + 38, cx - 11, top + 52)}${L(cx, top + 38, cx + 11, top + 52)}${T(cx, top + 68, a.label, { b: 1 })}</g>`);
      } else {
        heads.push(`<g class="it${cl}"><rect class="bx" x="${cx - 50}" y="${top}" width="100" height="34" rx="3"/>${T(cx, top + 22, a.label, { b: 1 })}</g>`);
      }
    });

    items.forEach((it) => {
      if (!vis(it.k)) return;
      const cl = cur(it.k);
      if (it.t === 'frame') {
        const pad = it.pad == null ? 60 : it.pad;
        const x1 = ax[it.from] - (it.padL != null ? it.padL : pad), x2 = ax[it.to] + (it.padR != null ? it.padR : pad), y1 = y(it.r1), y2 = y(it.r2);
        const tw = 16 + it.kind.length * 8;
        let s = `<rect class="fr" x="${x1}" y="${y1}" width="${x2 - x1}" height="${y2 - y1}"/>`;
        s += `<polygon class="ln tag" points="${pts([[x1, y1], [x1 + tw, y1], [x1 + tw, y1 + 12], [x1 + tw - 8, y1 + 21], [x1, y1 + 21]])}"/>`;
        let tx = T(x1 + 8, y1 + 15, it.kind, { a: 'start', b: 1 });
        if (it.guard) tx += T(x1 + tw + 10, y1 + 16, it.guard, { a: 'start', s: 12, h: 1 });
        (it.divs || []).forEach((d) => {
          s += `<line class="ln ds" x1="${x1}" y1="${y(d.r)}" x2="${x2}" y2="${y(d.r)}"/>`;
          if (d.guard) tx += T(x1 + 10, y(d.r) + 16, d.guard, { a: 'start', s: 12, h: 1 });
        });
        frames.push(`<g class="it${cl}">${s}</g>`);
        ftx.push(`<g class="it${cl}">${tx}</g>`);
      } else if (it.t === 'ref') {
        const x1 = ax[it.from] - 44, x2 = ax[it.to] + 44;
        msgs.push(`<g class="it${cl}"><rect class="bx" x="${x1}" y="${y(it.r) - 22}" width="${x2 - x1}" height="44"/><polygon class="ln tag" points="${pts([[x1, y(it.r) - 22], [x1 + 38, y(it.r) - 22], [x1 + 38, y(it.r) - 11], [x1 + 30, y(it.r) - 2], [x1, y(it.r) - 2]])}"/>${T(x1 + 7, y(it.r) - 9, 'ref', { a: 'start', b: 1, s: 12 })}${T((x1 + x2) / 2 + 14, y(it.r) + 5, it.text, { b: 1 })}</g>`);
      } else if (it.t === 'act') {
        barsS.push(`<g class="it${cl}"><rect class="bx" x="${ax[it.a] - 5}" y="${y(it.r1) - 6}" width="10" height="${y(it.r2) - y(it.r1) + 12}"/></g>`);
      } else if (it.t === 'x') {
        const cx = ax[it.a], cy = y(it.r);
        msgs.push(`<g class="it${cl}">${L(cx - 11, cy - 11, cx + 11, cy + 11, 'th')}${L(cx + 11, cy - 11, cx - 11, cy + 11, 'th')}</g>`);
      } else if (it.t === 'msg') {
        const yy = y(it.r), type = it.type || 'sync';
        let s;
        if (type === 'self') {
          const x = ax[it.from] + off(it.from, it.r, 1) + 0;
          s = `<polyline class="ln" points="${pts([[x, yy], [x + 40, yy], [x + 40, yy + 24], [x, yy + 24]])}"/>` + head('fill', x, yy + 24, Math.PI) + T(x + 48, yy + 8, it.label, { a: 'start', h: 1 });
        } else {
          const right = ax[it.to] > ax[it.from];
          const d = right ? 1 : -1;
          let x1 = ax[it.from] + d * (off(it.from, it.r, 1) ? 5 : 0);
          let x2 = ax[it.to] - d * (off(it.to, it.r, 1) ? 5 : 0);
          if (type === 'create') x2 = ax[it.to] - d * 50;
          const dash = type === 'ret' || type === 'create';
          s = `<line class="ln${dash ? ' ds' : ''}" x1="${x1}" y1="${yy}" x2="${x2}" y2="${yy}"/>` + head(type === 'sync' ? 'fill' : 'open', x2, yy, right ? 0 : Math.PI) + T((x1 + x2) / 2, yy - 8, it.label, { h: 1 });
        }
        msgs.push(`<g class="it${cl}">${s}</g>`);
      }
    });
    return `<svg class="dg" viewBox="0 0 ${W} ${H}" width="${W}" role="img" aria-label="${esc(spec.alt || 'Sequence diagram')}">${frames.join('')}${lifes.join('')}${barsS.join('')}${heads.join('')}${msgs.join('')}${ftx.join('')}</svg>`;
  }

  /* ---------- Vrij diagram: use case, ERD, class, MVC ---------- */
  function shapeOf(it) {
    if (it.t === 'actor') return { cx: it.x, cy: it.y + 38, w: 70, h: 84, sh: 'r' };
    if (it.t === 'uc') { const rx = it.rx || Math.max(60, Math.max.apply(null, String(it.text).split('|').map((l) => l.length)) * 3.7 + 24); const ry = it.ry || (String(it.text).split('|').length > 1 ? 30 : 25); return { cx: it.x, cy: it.y, w: rx * 2, h: ry * 2, sh: 'e' }; }
    if (it.t === 'sys') return { cx: it.x + it.w / 2, cy: it.y + it.h / 2, w: it.w, h: it.h, sh: 'r' };
    if (it.t === 'box') return { cx: it.x + it.w / 2, cy: it.y + it.h / 2, w: it.w, h: it.h, sh: 'r' };
    if (it.t === 'cls') {
      let h = 28 + (it.stereo ? 15 : 0);
      if (it.attrs) h += Math.max(it.attrs.length, 1) * 18 + 8;
      if (it.ops) h += Math.max(it.ops.length, 1) * 18 + 8;
      const mx = Math.max.apply(null, [String(it.name).length * 8 + 30].concat((it.attrs || []).map((a) => a.length * 6.9 + 22), (it.ops || []).map((a) => a.length * 6.9 + 22)));
      const w = Math.max(it.w || 160, Math.ceil(mx));
      return { cx: it.x + w / 2, cy: it.y + h / 2, w, h, sh: 'r' };
    }
    if (it.t === 'erd') { const h = 28 + it.cols.length * 18 + 8; return { cx: it.x + (it.w || 190) / 2, cy: it.y + h / 2, w: it.w || 190, h, sh: 'r' }; }
    if (it.t === 'note') { const n = String(it.text).split('|').length; const h = n * 16 + 14; const w = Math.max(it.w || 120, Math.max.apply(null, String(it.text).split('|').map((l) => l.length)) * 6.4 + 22); return { cx: it.x + w / 2, cy: it.y + h / 2, w, h, sh: 'r' }; }
    return null;
  }
  function edge(sh, tx, ty) { // punt op rand van vorm vanuit middelpunt richting (tx,ty)
    const dx = tx - sh.cx, dy = ty - sh.cy;
    if (!dx && !dy) return [sh.cx, sh.cy];
    if (sh.sh === 'e') { const k = 1 / Math.sqrt((dx / (sh.w / 2)) ** 2 + (dy / (sh.h / 2)) ** 2); return [sh.cx + dx * k, sh.cy + dy * k]; }
    const k = Math.min(Math.abs(dx) > 1e-6 ? sh.w / 2 / Math.abs(dx) : 1e9, Math.abs(dy) > 1e-6 ? sh.h / 2 / Math.abs(dy) : 1e9);
    return [sh.cx + dx * k, sh.cy + dy * k];
  }
  function crow(x, y, ux, uy, card) {
    const px = -uy, py = ux, many = /\*$/.test(card), zero = /^0/.test(card);
    let s = '';
    const at = (d, w) => [x + ux * d + px * w, y + uy * d + py * w];
    const ln = (a, b) => L(a[0], a[1], b[0], b[1]);
    let dist;
    if (many) { s += ln(at(15, 0), at(0, 8)) + ln(at(15, 0), at(0, -8)) + ln(at(15, 0), at(0, 0)); dist = 25; }
    else { s += ln(at(8, 7), at(8, -7)); dist = 18; }
    if (zero) { const c = at(dist, 0); s += `<circle class="ln wh" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="5"/>`; }
    else s += ln(at(dist, 7), at(dist, -7));
    return s;
  }
  function freeSVG(spec, upto, all) {
    const items = [];
    spec.steps.forEach((s, k) => (s.items || []).forEach((it) => items.push(Object.assign({}, it, { k: k + 1 }))));
    const reg = {};
    items.forEach((it) => { if (it.id) { const sh = shapeOf(it); if (sh) reg[it.id] = sh; } });
    // lijnen: geometrie vooraf (voor 'line:ID'-doelen)
    const geo = {};
    let minX = 1e9, minY = 1e9, maxX = -1e9, maxY = -1e9;
    const grow = (x1, y1, x2, y2) => { minX = Math.min(minX, x1); minY = Math.min(minY, y1); maxX = Math.max(maxX, x2); maxY = Math.max(maxY, y2); };
    Object.values(reg).forEach((s) => grow(s.cx - s.w / 2, s.cy - s.h / 2, s.cx + s.w / 2, s.cy + s.h / 2));
    items.forEach((it) => { if (it.t === 'sys') grow(it.x, it.y, it.x + it.w, it.y + it.h); if (it.t === 'text') grow(it.x - 80, it.y - 14, it.x + 80, it.y + 6); });
    items.filter((i) => i.t === 'line').forEach((l, idx) => {
      l._i = idx;
      const A = reg[l.a], tgt = String(l.b).indexOf('line:') === 0 ? null : reg[l.b];
      if (!A) return;
      let pts_;
      if (l.b === l.a) {
        const r = A.cx + A.w / 2, tp = A.cy - A.h / 2;
        pts_ = [[A.cx + A.w / 4, tp], [A.cx + A.w / 4, tp - 30], [r + 34, tp - 30], [r + 34, A.cy], [r, A.cy]];
      } else if (!tgt) {
        const g = geo[String(l.b).slice(5)]; if (!g) return;
        const mx = g.mid[0], my = g.mid[1];
        pts_ = [edge(A, mx, my), [mx, my]];
      } else {
        const via = l.via || [];
        const nextA = via.length ? via[0] : [tgt.cx, tgt.cy];
        const prevB = via.length ? via[via.length - 1] : [A.cx, A.cy];
        pts_ = [edge(A, nextA[0], nextA[1])].concat(via, [edge(tgt, prevB[0], prevB[1])]);
      }
      let tl = 0; const seg = [];
      for (let i = 1; i < pts_.length; i++) { const d = Math.hypot(pts_[i][0] - pts_[i - 1][0], pts_[i][1] - pts_[i - 1][1]); seg.push(d); tl += d; }
      let acc = 0, mid = pts_[0];
      for (let i = 0; i < seg.length; i++) { if (acc + seg[i] >= tl / 2) { const f = (tl / 2 - acc) / seg[i]; mid = [pts_[i][0] + (pts_[i + 1][0] - pts_[i][0]) * f, pts_[i][1] + (pts_[i + 1][1] - pts_[i][1]) * f]; break; } acc += seg[i]; }
      const id = l.id || ('_l' + idx);
      geo[id] = { pts: pts_, mid };
      pts_.forEach((p) => grow(p[0] - 20, p[1] - 20, p[0] + 20, p[1] + 20));
    });
    if (spec.bbox) { grow(spec.bbox[0], spec.bbox[1], spec.bbox[2], spec.bbox[3]); }
    const vx = minX - 20, vy = minY - 20, W = Math.ceil(maxX - minX + 40), H = Math.ceil(maxY - minY + 40);
    const out = [];
    const latest = {};
    items.forEach((it) => { if ((it.t === 'erd' || it.t === 'cls') && it.id && it.k <= upto) latest[it.id] = it.k; });
    items.forEach((it) => {
      if (it.k > upto) return;
      if ((it.t === 'erd' || it.t === 'cls') && it.id && latest[it.id] !== it.k) return;
      const cl = !all && it.k === upto ? ' cur' : '';
      let s = '';
      const sh = it.id ? reg[it.id] : null;
      if (it.t === 'sys') {
        s = `<rect class="fr sysb" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="4"/>` + T(it.x + it.w / 2, it.y + 22, it.text, { b: 1, s: 14 });
      } else if (it.t === 'actor') {
        const x = it.x, y0 = it.y;
        s = `<circle class="ln" cx="${x}" cy="${y0 + 9}" r="9"/>${L(x, y0 + 18, x, y0 + 40)}${L(x - 14, y0 + 26, x + 14, y0 + 26)}${L(x, y0 + 40, x - 12, y0 + 56)}${L(x, y0 + 40, x + 12, y0 + 56)}` + T(x, y0 + 72, it.text, { b: 1, s: 12.5, mid: false }) + (it.passive ? T(x, y0 + 86, '(passief)', { s: 11, c: 'mu' }) : '');
      } else if (it.t === 'uc') {
        s = `<ellipse class="bx" cx="${it.x}" cy="${it.y}" rx="${sh.w / 2}" ry="${sh.h / 2}"/>` + T(it.x, it.y + 4, it.text, { s: 12.5, mid: true });
      } else if (it.t === 'box') {
        s = `<rect class="bx${it.c ? ' ' + it.c : ''}" x="${it.x}" y="${it.y}" width="${it.w}" height="${it.h}" rx="${it.r == null ? 8 : it.r}"/>` + T(it.x + it.w / 2, it.y + it.h / 2 + (it.sub ? -2 : 5), it.text, { b: 1, s: 14 }) + (it.sub ? T(it.x + it.w / 2, it.y + it.h / 2 + 15, it.sub, { s: 11.5, c: 'mu' }) : '');
      } else if (it.t === 'cls') {
        let y = it.y; const w = sh.w;
        s = `<rect class="bx" x="${it.x}" y="${it.y}" width="${w}" height="${sh.h}"/>`;
        if (it.stereo) { s += T(it.x + w / 2, y + 16, it.stereo, { s: 11.5 }); y += 15; }
        s += T(it.x + w / 2, y + 19, it.name, { b: 1, i: !!it.abs });
        y += 28;
        [it.attrs, it.ops].forEach((list) => {
          if (!list) return;
          s += L(it.x, y, it.x + w, y);
          list.forEach((a, i) => { s += T(it.x + 9, y + 17 + i * 18, a, { a: 'start', s: 12.5, i: /^\*/.test(a) }).replace('>*', '>'); });
          y += Math.max(list.length, 1) * 18 + 8;
        });
      } else if (it.t === 'erd') {
        const w = sh.w; let y = it.y + 28;
        s = `<rect class="bx" x="${it.x}" y="${it.y}" width="${w}" height="${sh.h}"/>` + `<rect class="hdr" x="${it.x}" y="${it.y}" width="${w}" height="28"/>` + T(it.x + w / 2, it.y + 19, it.name, { b: 1, s: 14 });
        let sepDone = false;
        it.cols.forEach((c, i) => {
          const isPK = /^PK/.test(c[1] || '');
          if (!isPK && !sepDone && i > 0) { s += L(it.x, y + 3, it.x + w, y + 3); sepDone = true; y += 6; }
          if (c[2]) s += `<rect class="newrow" x="${it.x + 1}" y="${y + 1}" width="${w - 2}" height="18"/>`;
          s += T(it.x + 9, y + 16, c[0], { a: 'start', s: 12.5 }) + T(it.x + w - 9, y + 16, c[1] || '', { a: 'end', s: 11.5, c: 'mu' });
          y += 18;
        });
      } else if (it.t === 'note') {
        s = `<rect class="bx note" x="${it.x}" y="${it.y}" width="${sh.w}" height="${sh.h}"/>` + T(it.x + 9, it.y + 18, it.text, { a: 'start', s: 12 });
      } else if (it.t === 'text') {
        s = T(it.x, it.y, it.text, { a: it.a || 'middle', s: it.s || 13, b: it.b, i: it.i, c: it.c });
      } else if (it.t === 'line') {
        const g = geo[it.id || ('_l' + it._i)]; if (!g) return;
        const p = g.pts, n = p.length, kind = it.kind || 'assoc';
        const dash = kind === 'include' || kind === 'extend' || kind === 'dep' || kind === 'impl' || kind === 'dash' || kind === 'flow2';
        s = `<polyline class="ln${dash ? ' ds' : ''}${it.red ? ' red' : ''}" points="${pts(p)}"/>`;
        const e = p[n - 1], e0 = p[n - 2], b0 = p[0], b1 = p[1];
        const angE = Math.atan2(e[1] - e0[1], e[0] - e0[0]), angB = Math.atan2(b0[1] - b1[1], b0[0] - b1[0]);
        if (kind === 'include' || kind === 'extend' || kind === 'dep' || kind === 'navig' || kind === 'flow2') s += head('open', e[0], e[1], angE);
        else if (kind === 'flow') s += head('fill', e[0], e[1], angE);
        else if (kind === 'inherit' || kind === 'impl' || kind === 'gen') s += head('tri', e[0], e[1], angE);
        else if (kind === 'comp') s += head('dia', b0[0], b0[1], angB);
        else if (kind === 'agg') s += head('diaO', b0[0], b0[1], angB);
        if (it.erd) {
          const ud = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
          const ua = ud(b0, b1), ub = ud(e, e0);
          s += crow(b0[0], b0[1], ua[0], ua[1], it.ca) + crow(e[0], e[1], ub[0], ub[1], it.cb);
        }
        const nrm = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
        const near = (a, b, dist, side) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; const nn = nrm(a, b); return [a[0] + (b[0] - a[0]) / d * dist + nn[0] * side, a[1] + (b[1] - a[1]) / d * dist + nn[1] * side]; };
        if (it.label) {
          const nn = nrm(b0, e); const sd = it.lside || -1;
          const lx = g.mid[0] + nn[0] * 11 * sd * (it.kind === 'include' || it.kind === 'extend' ? 1.2 : 1), ly = g.mid[1] + nn[1] * 11 * sd + 4;
          s += T(lx, ly, it.label, { h: 1, s: 12, i: it.kind === 'include' || it.kind === 'extend', b: !!it.erd });
        }
        if (it.a === it.b) {
          const q0 = b0, q1 = e;
          if (it.ma != null) s += T(q0[0] - 6, q0[1] - 8, it.ma, { s: 12, a: 'end' });
          if (it.ra) s += T(q0[0] - 6, q0[1] - 34, it.ra, { s: 11.5, i: 1, c: 'mu', a: 'end' });
          if (it.mb != null) s += T(q1[0] + 8, q1[1] - 8, it.mb, { s: 12, a: 'start' });
          if (it.rb) s += T(q1[0] + 8, q1[1] + 17, it.rb, { s: 11.5, i: 1, c: 'mu', a: 'start' });
        } else {
        if (it.ma != null) { const q = near(b0, b1, 20, -11); s += T(q[0], q[1] + 4, it.ma, { s: 12 }); }
        if (it.mb != null) { const q = near(e, e0, 20, 11); s += T(q[0], q[1] + 4, it.mb, { s: 12 }); }
        if (it.ra) { const q = near(b0, b1, 40, 12); s += T(q[0], q[1] + 4, it.ra, { s: 11.5, i: 1, c: 'mu' }); }
        if (it.rb) { const q = near(e, e0, 40, -12); s += T(q[0], q[1] + 4, it.rb, { s: 11.5, i: 1, c: 'mu' }); }
        }
        if (it.num) { s += `<circle class="bx" cx="${g.mid[0]}" cy="${g.mid[1]}" r="10"/>` + T(g.mid[0], g.mid[1] + 4, it.num, { s: 12, b: 1 }); }
      }
      out.push(`<g class="it${cl}">${s}</g>`);
    });
    return `<svg class="dg" viewBox="${vx} ${vy} ${W} ${H}" width="${W}" role="img" aria-label="${esc(spec.alt || 'Diagram')}">${out.join('')}</svg>`;
  }

  const RENDER = { seq: seqSVG, free: freeSVG };

  /* ---------- UI ---------- */
  const DONE_KEY = 'sv_oef_done';
  const done = () => { try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}'); } catch (e) { return {}; } };
  const markDone = (id) => { const d = done(); d[id] = 1; try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) { /* */ } };
  let ACTIVE = null; // stage met toetsenbord-sturing

  function storyHTML(sit, mode, cur, all) {
    const ord = {}; let nOrd = 0;
    sit.story.forEach((g) => { if (typeof g !== 'string' && ord[g[0]] == null) ord[g[0]] = ++nOrd; });
    return sit.story.map((seg) => {
      if (typeof seg === 'string') return esc(seg);
      const z = seg[0], tx = esc(seg[1]);
      if (mode === 'oefen') return tx;
      const stepIdx = ord[z];
      const curZ = !all && sit.steps[cur - 1] && sit.steps[cur - 1].z;
      const seen = (sit.steps || []).some((s, i) => s.z === z && i + 1 < cur) || all;
      const on = curZ === z;
      return `<span class="sent${on ? ' on' : ''}${seen && !on ? ' seen' : ''}" data-z="${esc(z)}"><sup class="nb">${stepIdx}</sup>${tx}</span>`;
    }).join('');
  }

  function buildStage(type, sit, sitIdx, host) {
    const rid = type.id + ':' + sitIdx;
    const n = sit.steps.length;
    const st = { mode: 'uitleg', cur: 1, all: false, answer: false };
    host.innerHTML = '';
    const el = document.createElement('div'); el.className = 'oef-stage'; host.appendChild(el);

    function svgFor(upto, all) { return RENDER[type.renderer](sit, upto, all); }
    function scrollToCur(wrap) {
      const c = wrap.querySelector('.it.cur');
      if (!c || st.all) { wrap.scrollTop = 0; return; }
      const wb = wrap.getBoundingClientRect(), cb = c.getBoundingClientRect();
      const target = wrap.scrollTop + (cb.top - wb.top) - wb.height / 2 + cb.height / 2;
      wrap.scrollTo({ top: Math.max(0, target), behavior: 'smooth' });
    }
    function render() {
      const tabs = `<div class="oef-tabs"><button type="button" data-m="uitleg" class="${st.mode === 'uitleg' ? 'on' : ''}">📖 Uitleg stap voor stap</button><button type="button" data-m="oefen" class="${st.mode === 'oefen' ? 'on' : ''}">✍️ Teken zelf</button></div>`;
      let body = '';
      if (st.mode === 'uitleg') {
        const stp = sit.steps[st.cur - 1];
        body = `<div class="oef-fs"><div class="oef-dg" id="oefDg"></div>
          <div class="oef-ctl"><button type="button" class="btn" data-a="prev"${st.cur <= 1 && !st.all ? ' disabled' : ''}>◀ Vorige</button>
          <span class="oef-count">${st.all ? 'Alles getoond' : 'Stap ' + st.cur + ' van ' + n}</span>
          <button type="button" class="btn primary" data-a="next"${st.cur >= n && !st.all ? ' disabled' : ''}>Volgende ▶</button>
          <button type="button" class="btn" data-a="all">${st.all ? 'Terug naar stappen' : 'Toon alles'}</button>
          <button type="button" class="btn icon" data-a="fs" title="Volledig scherm">⛶</button></div>
          <div class="oef-exp">${st.all ? '<b>Het volledige diagram.</b> Klik op "Terug naar stappen" om het opnieuw stap voor stap te doorlopen.' : `<b>${esc(stp.titel)}</b> ${stp.uitleg}${stp.tip ? `<div class="oef-tip">💡 ${stp.tip}</div>` : ''}`}</div>
          <div class="oef-story" id="oefStory">${storyHTML(sit, 'uitleg', st.cur, st.all)}</div></div>`;
      } else {
        body = `<div class="oef-prac"><div class="oef-story big">${storyHTML(sit, 'oefen')}</div>
          <p class="muted small">Teken dit zelf in Visual Paradigm of op papier. Pas daarna vergelijk je met het antwoord.</p>
          <div class="oef-ctl"><button type="button" class="btn primary" data-a="ans">${st.answer ? 'Verberg antwoord' : 'Toon antwoord'}</button>${st.answer ? '<button type="button" class="btn icon" data-a="fs" title="Volledig scherm">⛶</button>' : ''}</div>
          ${st.answer ? `<div class="oef-fs"><div class="oef-dg" id="oefDg"></div>${sit.check ? `<div class="oef-exp"><b>Controleer zelf:</b><ul>${sit.check.map((c) => '<li>' + c + '</li>').join('')}</ul></div>` : ''}<details class="oef-why"><summary>Waarom zo? De redenering per stap</summary><ol>${sit.steps.map((s) => `<li><b>${esc(s.titel)}</b> ${s.uitleg}</li>`).join('')}</ol></details></div>` : ''}</div>`;
      }
      el.innerHTML = `<div class="oef-sh"><h3>Situatie ${sitIdx + 1}: ${esc(sit.titel)}</h3>${tabs}</div>${body}`;
      const dg = el.querySelector('#oefDg');
      if (dg) {
        const full = st.mode === 'oefen' || st.all;
        dg.innerHTML = svgFor(full ? n : st.cur, full);
        if (st.mode === 'uitleg') setTimeout(() => scrollToCur(dg), 30);
      }
      const sentOn = el.querySelector('.sent.on'), sb = el.querySelector('#oefStory');
      if (sentOn && sb) sb.scrollTo({ top: Math.max(0, sentOn.offsetTop - sb.offsetTop - 30), behavior: 'smooth' });
    }
    el.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.m) { st.mode = b.dataset.m; st.all = false; st.answer = false; render(); return; }
      const a = b.dataset.a;
      if (a === 'next') { if (st.all) return; st.cur = Math.min(n, st.cur + 1); render(); }
      else if (a === 'prev') { st.cur = Math.max(1, st.cur - 1); render(); }
      else if (a === 'all') { st.all = !st.all; if (st.all) markDone(rid); render(); }
      else if (a === 'ans') { st.answer = !st.answer; if (st.answer) { markDone(rid); host.dispatchEvent(new CustomEvent('oef-done', { bubbles: true })); } render(); }
      else if (a === 'fs') {
        const f = el.querySelector('.oef-fs');
        if (document.fullscreenElement) document.exitFullscreen(); else if (f && f.requestFullscreen) f.requestFullscreen();
      }
    });
    document.addEventListener('fullscreenchange', () => { const dg = el.querySelector('#oefDg'); if (dg && st.mode === 'uitleg') setTimeout(() => scrollToCur(dg), 80); });
    ACTIVE = {
      el, key(k) {
        if (st.mode !== 'uitleg') return;
        if (k === 'ArrowRight') { if (st.all) return; if (st.cur < n) { st.cur++; render(); } else { st.cur = n; } }
        if (k === 'ArrowLeft') { if (st.all) { st.all = false; render(); } else if (st.cur > 1) { st.cur--; render(); } }
      }
    };
    render();
    if (st.cur >= n) markDone(rid);
  }

  function mount(root) {
    root.innerHTML = '';
    const head = document.createElement('div'); head.className = 'oef-head';
    head.innerHTML = `<h1>🎯 Diagrammen oefenen</h1><p class="muted">Kies bij elk diagramtype een situatie. Bij elke situatie kies je zelf: <b>📖 Uitleg stap voor stap</b> (het diagram bouwt zich op bij elke zin van het verhaaltje) of <b>✍️ Teken zelf</b> (enkel het verhaaltje, jij tekent, daarna vergelijk je met het antwoord). Pijltjes links en rechts op je toetsenbord werken ook. Op het examen (5/1) teken je de diagrammen in StarUML (ERD) en Visual Paradigm (de rest).</p>`;
    root.appendChild(head);
    TYPES.forEach((type) => {
      const sec = document.createElement('section'); sec.className = 'oef-type'; sec.id = 'oef-' + type.id;
      sec.innerHTML = `<h2>${esc(type.title)}</h2><p class="muted oef-intro">${type.intro}</p><div class="oef-btns"></div><div class="oef-host"></div>`;
      const btns = sec.querySelector('.oef-btns'), host = sec.querySelector('.oef-host');
      const paint = () => {
        const d = done();
        type.situaties.forEach((sit, i) => {
          const b = btns.children[i] || btns.appendChild(document.createElement('button'));
          b.type = 'button'; b.className = 'chip' + (b.classList.contains('active') ? ' active' : '');
          b.innerHTML = `Situatie ${i + 1}: ${esc(sit.titel)}${d[type.id + ':' + i] ? ' <span class="oef-ok">✓</span>' : ''}`;
          b.onclick = () => {
            const was = b.classList.contains('active');
            [].forEach.call(btns.children, (c) => c.classList.remove('active'));
            if (was) { host.innerHTML = ''; return; }
            b.classList.add('active');
            buildStage(type, sit, i, host);
            host.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
          };
        });
      };
      paint();
      host.addEventListener('click', () => setTimeout(paint, 0));
      root.appendChild(sec);
    });
  }
  window.OEF.mount = mount;
  window.OEF.render = (type, sit, upto, all) => RENDER[type](sit, upto, all);
  document.addEventListener('keydown', (e) => {
    if (!ACTIVE || !document.body.contains(ACTIVE.el) || /input|textarea|select/i.test((e.target.tagName || ''))) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { if (ACTIVE.el.offsetParent !== null) { e.preventDefault(); ACTIVE.key(e.key); } }
  });
  window.showOef = function () {
    showView('Oef');
    document.getElementById('crumb').textContent = 'Oefenen';
    const box = document.getElementById('oefBox');
    if (box && !box.dataset.ready) { mount(box); box.dataset.ready = '1'; }
  };
  const btn = document.getElementById('btnOef');
  if (btn) btn.onclick = () => { location.hash = '#/oefen'; };
})();
