// Eén serverless functie voor de hele backend: login, samenvattingen (Netlify Blobs) en Gemini.
import { getStore } from "@netlify/blobs";
import { createHmac, timingSafeEqual, randomUUID } from "node:crypto";

const COOKIE = "sv_session";
const SESSION_DAYS = 30;
const MAX_CONTENT = 900_000; // tekens, ruim onder de blob-limiet
const FORMATS = ["markdown", "text", "json", "javascript"];

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...headers },
  });
const fail = (message, status = 400) => json({ error: message }, status);

// ---------- auth ----------
const secret = () => process.env.SESSION_SECRET || `sv::${process.env.APP_PASSWORD || ""}`;
const sign = (payload) => createHmac("sha256", secret()).update(payload).digest("base64url");

function makeToken() {
  const exp = Date.now() + SESSION_DAYS * 86400_000;
  const payload = String(exp);
  return `${payload}.${sign(payload)}`;
}
function validToken(token) {
  if (!token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = sign(payload);
  const a = Buffer.from(sig), b = Buffer.from(expected);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  return Number(payload) > Date.now();
}
function readCookie(req, name) {
  const raw = req.headers.get("cookie") || "";
  for (const part of raw.split(";")) {
    const [k, ...v] = part.trim().split("=");
    if (k === name) return v.join("=");
  }
  return "";
}
function safeEqual(x, y) {
  const a = Buffer.from(String(x)), b = Buffer.from(String(y));
  return a.length === b.length && timingSafeEqual(a, b);
}
const cookieHeader = (value, maxAge) =>
  `${COOKIE}=${value}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${maxAge}`;

// ---------- opslag ----------
const store = () => getStore({ name: "summaries", consistency: "strong" });

async function readIndex(s) {
  return (await s.get("_index", { type: "json" })) || [];
}
const metaOf = (r) => ({
  id: r.id, title: r.title, course: r.course || "", format: r.format,
  favorite: !!r.favorite, status: r.status || "todo",
  created: r.created, updated: r.updated, words: r.words || 0,
  hasExam: !!r.hasExam,
});
const countWords = (t) => (String(t).match(/\S+/g) || []).length;

function detectExam(format, content) {
  if (format !== "json") return false;
  try {
    const p = JSON.parse(content);
    return !!(p && p.examPool);
  } catch { return false; }
}

function clean(body, existing = {}) {
  const format = FORMATS.includes(body.format) ? body.format : existing.format || "markdown";
  const content = typeof body.content === "string" ? body.content : existing.content || "";
  if (content.length > MAX_CONTENT) throw new Error("Samenvatting is te groot (max ~900k tekens).");
  const title = String(body.title ?? existing.title ?? "").trim().slice(0, 200) || "Ongetiteld";
  const course = String(body.course ?? existing.course ?? "").trim().slice(0, 100);
  const now = new Date().toISOString();
  return {
    id: existing.id || body.id || randomUUID(),
    title, course, format, content,
    favorite: body.favorite ?? existing.favorite ?? false,
    status: ["todo", "bezig", "klaar"].includes(body.status) ? body.status : existing.status || "todo",
    created: existing.created || body.created || now,
    updated: body.keepDates ? body.updated || now : now,
    words: countWords(content),
    hasExam: detectExam(format, content),
  };
}

async function saveRecord(s, rec) {
  await s.setJSON(`item/${rec.id}`, rec);
  const idx = await readIndex(s);
  const next = idx.filter((m) => m.id !== rec.id);
  next.push(metaOf(rec));
  await s.setJSON("_index", next);
}

// ---------- Gemini ----------
async function gemini(parts, { json: wantJson = false, temperature = 0.35 } = {}) {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is nog niet ingesteld in Netlify.");
  const main = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  // Bij overbelasting (503/429) eerst opnieuw proberen, dan een lichter model als reserve.
  const models = [main, main, "gemini-2.5-flash-lite", "gemini-2.0-flash"].filter((m, i, a) => i < 2 || m !== main);
  let lastError = "Gemini is momenteel niet bereikbaar.";
  for (let i = 0; i < models.length; i++) {
    if (i > 0) await new Promise((r) => setTimeout(r, 700 * i));
    const resp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${models[i]}:generateContent`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": key },
        body: JSON.stringify({
          contents: parts,
          generationConfig: { temperature, ...(wantJson ? { responseMimeType: "application/json" } : {}) },
        }),
      },
    );
    const data = await resp.json().catch(() => ({}));
    if (resp.ok) {
      const text = data?.candidates?.[0]?.content?.parts?.map((p) => p.text || "").join("\n").trim();
      if (text) return text;
      lastError = "Gemini gaf geen tekst terug.";
      continue;
    }
    lastError = data?.error?.message || `Gemini-fout (${resp.status})`;
    if (![429, 500, 503, 504].includes(resp.status)) break; // andere fouten heeft opnieuw proberen geen zin
  }
  throw new Error(lastError);
}
function parseJson(text) {
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  return JSON.parse((fenced ? fenced[1] : text).trim());
}
const studyText = (rec) => {
  let body = rec.content;
  if (rec.format === "json" || rec.format === "javascript") {
    try {
      const p = rec.format === "json" ? JSON.parse(rec.content) : new Function(`return (${rec.content});`)();
      body = p?.summary || p?.content || JSON.stringify(p);
    } catch { /* val terug op ruwe tekst */ }
  }
  return String(body).slice(0, 60_000);
};

async function ai(s, body) {
  const rec = body.id ? await s.get(`item/${body.id}`, { type: "json" }) : null;
  if (!rec && body.mode !== "grade") throw new Error("Samenvatting niet gevonden.");
  const ctx = rec ? `Titel: ${rec.title}\n\nSamenvatting:\n${studyText(rec)}` : "";

  if (body.mode === "chat") {
    const history = (body.history || []).slice(-10).map((m) => ({
      role: m.role === "user" ? "user" : "model",
      parts: [{ text: String(m.text).slice(0, 4000) }],
    }));
    const system =
      "Je bent een studiebuddy. Antwoord in het Nederlands, duidelijk en beknopt. Gebruik de samenvatting hieronder als hoofdcontext, " +
      "maar je mag algemene kennis toevoegen; maak dan duidelijk wat uit de samenvatting komt en wat extra uitleg is.\n\n" + ctx;
    const text = await gemini([
      { role: "user", parts: [{ text: system }] },
      { role: "model", parts: [{ text: "Begrepen, stel je vraag." }] },
      ...history,
      { role: "user", parts: [{ text: String(body.message || "").slice(0, 4000) }] },
    ]);
    return { text };
  }

  if (body.mode === "quiz") {
    const count = Math.min(Math.max(Number(body.count) || 10, 3), 25);
    const kind = body.kind === "mc" ? 'Gebruik alleen meerkeuzevragen (type "mc", 4 opties).'
      : body.kind === "open" ? 'Gebruik alleen open vragen (type "open").'
      : 'Gebruik een mix van meerkeuzevragen (type "mc") en open vragen (type "open").';
    const prompt = `Maak ${count} examenvragen in het Nederlands over deze samenvatting. ${kind}
Geef ENKEL JSON terug:
{"questions":[
 {"type":"mc","question":"...","options":["...","...","...","..."],"correctIndex":0,"explanation":"..."},
 {"type":"open","question":"...","answer":"kern van het juiste antwoord"}
]}

${ctx}`;
    const out = parseJson(await gemini([{ role: "user", parts: [{ text: prompt }] }], { json: true }));
    if (!Array.isArray(out.questions)) throw new Error("Ongeldig antwoord van de AI.");
    return out;
  }

  if (body.mode === "grade") {
    const prompt = `Beoordeel dit studentenantwoord.
Vraag: ${String(body.question).slice(0, 2000)}
Juist antwoord (kern): ${String(body.answer).slice(0, 2000)}
Antwoord van de student: ${String(body.userAnswer).slice(0, 4000)}
Geef ENKEL JSON: {"correct": true|false, "feedback": "korte uitleg in het Nederlands"}`;
    return parseJson(await gemini([{ role: "user", parts: [{ text: prompt }] }], { json: true, temperature: 0.1 }));
  }

  if (body.mode === "cards") {
    const cached = await s.get(`cards/${rec.id}`, { type: "json" });
    if (cached && cached.updated === rec.updated && !body.refresh) return { cards: cached.cards };
    const prompt = `Maak 15 tot 25 flashcards in het Nederlands van deze samenvatting (begrippen, definities, verschillen, stappen).
Geef ENKEL JSON: {"cards":[{"front":"vraag of begrip","back":"beknopt antwoord"}]}

${ctx}`;
    const out = parseJson(await gemini([{ role: "user", parts: [{ text: prompt }] }], { json: true }));
    if (!Array.isArray(out.cards)) throw new Error("Ongeldig antwoord van de AI.");
    await s.setJSON(`cards/${rec.id}`, { updated: rec.updated, cards: out.cards });
    return { cards: out.cards };
  }

  throw new Error("Onbekende AI-modus.");
}

// ---------- router ----------
export default async (req) => {
  const url = new URL(req.url);
  const path = url.pathname.replace(/^\/api\/?/, "").replace(/\/$/, "");
  const parts = path.split("/").filter(Boolean);
  const method = req.method;

  if (!process.env.APP_PASSWORD) {
    return fail("APP_PASSWORD is nog niet ingesteld in Netlify (Site configuration → Environment variables).", 503);
  }

  // Login / sessie
  if (path === "login" && method === "POST") {
    const body = await req.json().catch(() => ({}));
    if (!safeEqual(body.password || "", process.env.APP_PASSWORD)) {
      await new Promise((r) => setTimeout(r, 800));
      return fail("Wachtwoord klopt niet.", 401);
    }
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader(makeToken(), SESSION_DAYS * 86400) });
  }
  if (path === "logout" && method === "POST") {
    return json({ ok: true }, 200, { "Set-Cookie": cookieHeader("", 0) });
  }
  if (path === "session") {
    return json({ authed: validToken(readCookie(req, COOKIE)), ai: !!process.env.GEMINI_API_KEY });
  }

  if (!validToken(readCookie(req, COOKIE))) return fail("Niet ingelogd.", 401);

  const s = store();
  try {
    if (path === "plan") {
      if (method === "GET") return json({ plan: await s.get("plan", { type: "json" }) });
      if (method === "PUT") {
        const body = await req.json().catch(() => ({}));
        if (!Array.isArray(body.items) || body.items.length > 1000) return fail("Ongeldige planning.", 400);
        const items = body.items.map((i) => ({ id: String(i.id || "").slice(0, 40), d: String(i.d || "").slice(0, 10), t: String(i.t || "").slice(0, 5), e: String(i.e || "").slice(0, 5), c: String(i.c || "ALG").slice(0, 8), x: String(i.x || "").slice(0, 500), l: i.l && typeof i.l === "object" ? { id: i.l.id ? String(i.l.id).slice(0, 80) : undefined, c: String(i.l.c || "").slice(0, 80), k: String(i.l.k || "").slice(0, 120), h: String(i.l.h || "").slice(0, 200) } : null, done: !!i.done, exam: !!i.exam, urgent: !!i.urgent }));
        await s.setJSON("plan", { items, updated: new Date().toISOString() });
        return json({ ok: true });
      }
    }
    if (parts[0] === "summaries") {
      if (parts.length === 1 && method === "GET") {
        const idx = await readIndex(s);
        return json({ items: idx.sort((a, b) => b.updated.localeCompare(a.updated)) });
      }
      if (parts.length === 1 && method === "POST") {
        const body = await req.json();
        const rec = clean(body);
        await saveRecord(s, rec);
        return json({ item: rec }, 201);
      }
      if (parts.length === 2) {
        const id = parts[1];
        const existing = await s.get(`item/${id}`, { type: "json" });
        if (method === "GET") return existing ? json({ item: existing }) : fail("Niet gevonden.", 404);
        if (!existing) return fail("Niet gevonden.", 404);
        if (method === "PUT" || method === "PATCH") {
          const rec = clean(await req.json(), existing);
          rec.id = existing.id;
          await saveRecord(s, rec);
          return json({ item: rec });
        }
        if (method === "DELETE") {
          await s.delete(`item/${id}`);
          await s.delete(`cards/${id}`);
          const idx = await readIndex(s);
          await s.setJSON("_index", idx.filter((m) => m.id !== id));
          return json({ ok: true });
        }
      }
    }

    // Bulk-import (gebruikt door de Gist-migratie): body = { items: [...] }
    if (path === "import" && method === "POST") {
      const { items } = await req.json();
      if (!Array.isArray(items)) return fail("items ontbreekt.");
      const idx = await readIndex(s);
      const known = new Set(idx.map((m) => `${m.title}::${m.course}`));
      let added = 0, skipped = 0;
      for (const it of items.slice(0, 200)) {
        const key = `${String(it.title || "").trim()}::${String(it.course || "").trim()}`;
        if (known.has(key)) { skipped++; continue; }
        const rec = clean({ ...it, keepDates: true });
        await s.setJSON(`item/${rec.id}`, rec);
        idx.push(metaOf(rec));
        known.add(key);
        added++;
      }
      await s.setJSON("_index", idx);
      return json({ added, skipped });
    }

    // Vaste samenvattingen uit de repo (seed/ -> seed-data.mjs): toevoegen, bijwerken of een vak geven.
    if (path === "seed" && method === "POST") {
      const { default: seed } = await import("./seed-data.mjs");
      const idx = await readIndex(s);
      let added = 0, updated = 0, same = 0, retagged = 0;
      for (const r of seed.retag || []) {
        for (const m of idx) {
          if (m.title !== r.title || m.course) continue;
          const rec = await s.get(`item/${m.id}`, { type: "json" });
          if (!rec) continue;
          rec.course = r.course;
          await s.setJSON(`item/${rec.id}`, rec);
          m.course = r.course;
          retagged++;
        }
      }
      for (const it of seed.items) {
        const found = idx.find((m) => m.title === it.title);
        if (!found) {
          const rec = clean({ ...it });
          await s.setJSON(`item/${rec.id}`, rec);
          idx.push(metaOf(rec));
          added++;
          continue;
        }
        const old = await s.get(`item/${found.id}`, { type: "json" });
        if (old && old.content === it.content && old.course === it.course) { same++; continue; }
        const next = clean({ title: it.title, course: it.course, format: it.format, content: it.content }, old || {});
        next.id = found.id;
        await s.setJSON(`item/${next.id}`, next);
        idx[idx.indexOf(found)] = metaOf(next);
        updated++;
      }
      await s.setJSON("_index", idx);
      return json({ added, updated, same, retagged });
    }

    if (path === "ai" && method === "POST") {
      return json(await ai(s, await req.json()));
    }
  } catch (err) {
    return fail(err.message || "Er ging iets mis.", 500);
  }

  return fail("Onbekende route.", 404);
};

export const config = { path: "/api/*" };
