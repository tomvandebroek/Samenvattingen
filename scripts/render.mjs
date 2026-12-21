// Zet de markdown uit seed/ om naar rijke HTML (kaarten, kleurblokken, tabellen, schema's).
import { diagramFor } from "./diagrams.mjs";

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function inline(s) {
  const codes = [];
  s = esc(s).replace(/`([^`]+)`/g, (_, c) => (codes.push(c), `\u0000${codes.length - 1}\u0000`));
  s = s.replace(/\*\*(.+?)\*\*/g, "<b>$1</b>").replace(/(^|[\s(])\*([^*\s][^*]*?)\*(?=[\s).,:;!?]|$)/g, "$1<i>$2</i>");
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2">$1</a>');
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[+i]}</code>`);
}
const plain = (s) => s.replace(/<[^>]+>/g, "");
const CO = [
  [/^(Examenvallen|Examenvraag|Examen)\b/i, "exam", "🎓"],
  [/^(Let op|Pas op|Valkuil|Verwar)/i, "warn", "⚠️"],
  [/^(Tip|Onthoud|Eselsbrug|Trucje)/i, "tip", "💡"],
  [/^(Voorbeeld|Bijvoorbeeld)/i, "ex", "🔎"],
  [/^(Waarom|Idee|Kort gezegd|Samengevat)/i, "idea", "🧠"],
];
function coType(raw) {
  const m = /^\*\*(.+?)\*\*/.exec(raw.trim());
  if (!m) return null;
  for (const [re, k, ic] of CO) if (re.test(m[1].trim())) return [k, ic];
  return null;
}

function parseList(lines, i) {
  const items = [];
  const re = /^(\s*)([-*]|\d+\.)\s+(.*)$/;
  const ordered = /^\s*\d+\./.test(lines[i]);
  const base = lines[i].match(/^(\s*)/)[1].length;
  while (i < lines.length) {
    const m = re.exec(lines[i]);
    if (m && m[1].length === base) { items.push({ text: m[3], kids: [] }); i++; continue; }
    if (m && m[1].length > base && items.length) {
      const sub = parseList(lines, i); items[items.length - 1].kids.push(sub.list); i = sub.i; continue;
    }
    if (lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && items.length && !m) { items[items.length - 1].text += " " + lines[i].trim(); i++; continue; }
    break;
  }
  return { list: { ordered, items }, i };
}
function renderList(l, top = true) {
  const tag = l.ordered ? "ol" : "ul";
  const termRe = /^\*\*(.+?)\*\*(\s*:|(?<=:\*\*))\s*(.*)$/s;
  const termCount = l.items.filter((it) => termRe.test(it.text) && !coType(it.text)).length;
  if (!l.ordered && top && l.items.length >= 3 && termCount >= Math.ceil(l.items.length * 0.6)) {
    return `<div class="terms">${l.items.map((it) => {
      const m = termRe.exec(it.text);
      const kids = it.kids.map((k) => renderList(k, false)).join("");
      return m && !coType(it.text)
        ? `<div class="term"><b>${inline(m[1].replace(/:$/, ""))}</b><p>${inline(m[3])}</p>${kids}</div>`
        : `<div class="term wide"><p>${inline(it.text)}</p>${kids}</div>`;
    }).join("")}</div>`;
  }
  return `<${tag}${l.ordered ? ' class="steps"' : ""}>${l.items.map((it) => {
    const c = coType(it.text), kids = it.kids.map((k) => renderList(k, false)).join("");
    return c ? `<li class="co ${c[0]}"><span class="ic">${c[1]}</span><div>${inline(it.text)}${kids}</div></li>` : `<li>${inline(it.text)}${kids}</li>`;
  }).join("")}</${tag}>`;
}
function renderTable(rows) {
  const cells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const head = cells(rows[0]), body = rows.slice(2).map(cells);
  return `<div class="tw"><table><thead><tr>${head.map((h) => `<th>${inline(h)}</th>`).join("")}</tr></thead><tbody>${body.map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}

// ```erd: een regel zonder inspringing = entiteit; ingesprongen regels = attributen ("naam PK", "clubId FK1 NNA", "email AK NA")
function renderErd(lines) {
  const ents = []; let cur = null;
  for (const l of lines) {
    if (!l.trim()) continue;
    if (!/^\s/.test(l)) { cur = { name: l.trim(), attrs: [] }; ents.push(cur); } else if (cur) cur.attrs.push(l.trim());
  }
  return `<div class="erd">${ents.map((e) => `<div class="ent"><div class="en">${esc(e.name)}</div>${e.attrs.map((a) => {
    const w = a.split(/\s+/), name = w[0], tags = w.slice(1);
    const key = tags.find((t) => /^(PK|AK|FK\d*)/.test(t)) || "";
    const nul = tags.filter((t) => /^(NA|NNA)$/.test(t)).join(" ");
    const other = tags.filter((t) => !/^(PK|AK|FK\d*|NA|NNA)$/.test(t)).join(" ");
    const keys = tags.filter((t) => /^(PK|AK|FK\d*)$/.test(t));
    return `<div class="at${keys.includes("PK") ? " pk" : ""}"><span class="an">${esc(name)}${other ? ` <i>${esc(other)}</i>` : ""}</span><span class="tg">${keys.map((k) => `<b class="k ${k.slice(0, 2).toLowerCase()}">${k}</b>`).join("")}${nul ? `<em>${nul}</em>` : ""}</span></div>`;
  }).join("")}</div>`).join("")}</div>`;
}

function blocks(lines, file) {
  let out = "", i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (!ln.trim()) { i++; continue; }
    if (ln.startsWith("```")) {
      const kind = ln.slice(3).trim(); const buf = []; i++;
      while (i < lines.length && !lines[i].startsWith("```")) buf.push(lines[i++]);
      i++; out += kind === "erd" ? renderErd(buf) : `<pre><code>${esc(buf.join("\n"))}</code></pre>`; continue;
    }
    const h3 = /^###\s+(.*)$/.exec(ln);
    if (h3) { out += `<h3>${inline(h3[1])}</h3>` + diagramFor(file, h3[1].trim()); i++; continue; }
    if (ln.trim().startsWith("|") && lines[i + 1] && /^\s*\|[\s:|-]+\|\s*$/.test(lines[i + 1])) {
      const rows = []; while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(lines[i++]);
      out += renderTable(rows); continue;
    }
    if (/^\s*([-*]|\d+\.)\s+/.test(ln)) { const r = parseList(lines, i); out += renderList(r.list); i = r.i; continue; }
    if (ln.startsWith(">")) {
      const buf = []; while (i < lines.length && lines[i].startsWith(">")) buf.push(lines[i++].replace(/^>\s?/, ""));
      out += `<div class="co idea"><span class="ic">🧠</span><div>${inline(buf.join(" "))}</div></div>`; continue;
    }
    const buf = []; while (i < lines.length && lines[i].trim() && !/^(#|```|>|\s*([-*]|\d+\.)\s|\s*\|)/.test(lines[i])) buf.push(lines[i++]);
    if (!buf.length) { buf.push(lines[i++]); }
    const t = buf.join(" "), c = coType(t);
    out += c ? `<div class="co ${c[0]}"><span class="ic">${c[1]}</span><div>${inline(t)}</div></div>` : `<p>${inline(t)}</p>`;
  }
  return out;
}

export function renderRich(md, file) {
  const lines = md.split(/\r?\n/);
  const secs = []; let cur = { title: null, lines: [] };
  for (const l of lines) {
    if (/^##\s+/.test(l)) { secs.push(cur); cur = { title: l.replace(/^##\s+/, "").trim(), lines: [] }; } else cur.lines.push(l);
  }
  secs.push(cur);
  let html = "", n = 0;
  const intro = secs[0].lines.filter((l) => !/^#\s/.test(l));
  const kicker = (secs[0].lines.find((l) => /^#\s/.test(l)) || "").replace(/^#\s+/, "");
  html += `<div class="hero-card">${kicker ? `<div class="kick">${inline(kicker)}</div>` : ""}${blocks(intro, file)}</div>`;
  for (const s of secs.slice(1)) {
    n++;
    const m = /^(\d+)\.\s+(.*)$/.exec(s.title); const label = m ? m[2] : s.title;
    const kind = /examenvallen|mogelijke vragen|tips voor het examen|praktische tips|snelle herkenning/i.test(s.title) ? " exam" : /^mijn (app|bot)/i.test(s.title) ? " mine" : "";
    html += `<details class="blk c${(n - 1) % 6}${kind}" open><summary><span class="num">${kind.includes("exam") ? "🎓" : kind ? "★" : m ? m[1] : n}</span><h2>${inline(label)}</h2><span class="known" title="Markeer als gekend"></span></summary><div class="bd">${diagramFor(file, label)}${blocks(s.lines, file)}</div></details>`;
  }
  return html;
}
