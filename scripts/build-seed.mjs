// Leest seed/<vak>/<titel>.md en schrijft netlify/functions/seed-data.mjs.
// Gebruik: node scripts/build-seed.mjs   (opnieuw uitvoeren na elke wijziging in seed/)
import { readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { renderRich } from "./render.mjs";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const seedDir = join(root, "seed");

// Bestaande samenvattingen zonder vak krijgen hier een vak (enkel als het vak nog leeg is).
const retag = [
  { title: "Software Modeling and Design — PRAKTIJK", course: "Software Modeling and Design" },
  { title: "Software Modeling and Design — THEORIE", course: "Software Modeling and Design" },
  { title: "Software Modeling and Design — DIAGRAMMEN UITGELEGD", course: "Software Modeling and Design" },
  { title: "AI oefenexamen pool", course: "Artificial Intelligence" },
  { title: "Artificial Intelligence cheatsheat", course: "Artificial Intelligence" },
  { title: "Artificial Intelligence", course: "Artificial Intelligence" },
  { title: "Artificial Intelligence Horloge", course: "Artificial Intelligence" },
  { title: "Business & IT Processes", course: "Business & IT Processes" },
  { title: "Business & IT Processes Horloge", course: "Business & IT Processes" },
  { title: "Business & IT Processes Examenvragen", course: "Business & IT Processes" },
  { title: "Java Dev Theorie", course: "Java Development" },
  { title: "Java Dev Praktijk", course: "Java Development" },
  { title: "React & .net", course: "React & .NET Development" },
];

function parse(raw) {
  const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n([\s\S]*)$/.exec(raw);
  if (!m) throw new Error("front matter ontbreekt");
  const meta = {};
  for (const line of m[1].split(/\r?\n/)) {
    const i = line.indexOf(":");
    if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
  }
  return { meta, body: m[2].replace(/^\s+/, "") };
}

const items = [];
for (const dir of readdirSync(seedDir).sort()) {
  const full = join(seedDir, dir);
  if (!statSync(full).isDirectory()) continue;
  for (const f of readdirSync(full).sort()) {
    if (!f.endsWith(".md")) continue;
    const { meta, body } = parse(readFileSync(join(full, f), "utf8"));
    if (!meta.title) throw new Error(`${dir}/${f}: titel ontbreekt`);
    items.push({ title: meta.title, course: meta.course || dir, format: "markdown", content: renderRich(body, meta.title) });
  }
}

const out = `// AUTOMATISCH GEGENEREERD door scripts/build-seed.mjs. Niet met de hand aanpassen.\nexport default ${JSON.stringify({ retag, items }, null, 1)};\n`;
writeFileSync(join(root, "netlify", "functions", "seed-data.mjs"), out);
console.log(`${items.length} samenvattingen geschreven (${Math.round(out.length / 1024)} kB)`);
