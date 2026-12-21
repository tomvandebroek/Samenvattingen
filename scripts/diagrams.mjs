// Kleine SVG-schema's die in de samenvattingen worden gezet. Kleuren komen uit style.css (.dg .b1 ... .b5).
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const svg = (w, h, inner, cap) =>
  `<figure class="dg"><svg viewBox="0 0 ${w} ${h}" role="img" xmlns="http://www.w3.org/2000/svg">${inner}</svg>${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
const box = (x, y, w, h, k, lines) => {
  const ls = Array.isArray(lines) ? lines : [lines];
  const t = ls.map((l, i) => `<text x="${x + w / 2}" y="${y + h / 2 + (i - (ls.length - 1) / 2) * 16 + 5}" text-anchor="middle" class="${i ? "sub" : "tt"}">${esc(l)}</text>`).join("");
  return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="11" class="b${k}"/>${t}`;
};
const arrow = (x1, y1, x2, y2, label = "") => {
  const a = Math.atan2(y2 - y1, x2 - x1), s = 8;
  const p = (t) => [x2 - s * Math.cos(a + t), y2 - s * Math.sin(a + t)].map((n) => n.toFixed(1)).join(",");
  const lx = (x1 + x2) / 2, ly = (y1 + y2) / 2 - 6;
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="ln"/><polygon points="${x2},${y2} ${p(0.45)} ${p(-0.45)}" class="ah"/>` +
    (label ? `<text x="${lx}" y="${ly}" text-anchor="middle" class="lb">${esc(label)}</text>` : "");
};
const txt = (x, y, s, c = "lb") => `<text x="${x}" y="${y}" text-anchor="middle" class="${c}">${esc(s)}</text>`;

const D = {};

D.clean = svg(640, 270,
  box(40, 14, 220, 52, 1, ["Presentation / API", "controllers, input"]) +
  box(380, 14, 220, 52, 3, ["Infrastructure", "EF Core, database, S3"]) +
  box(210, 104, 220, 52, 2, ["Application", "use cases + interfaces (ports)"]) +
  box(210, 196, 220, 52, 4, ["Domain", "entities, regels (de kern)"]) +
  arrow(150, 66, 262, 104) + arrow(490, 66, 378, 104) + arrow(320, 156, 320, 196) +
  txt(112, 100, "kent") + txt(528, 100, "implementeert ports"),
  "Dependency rule: de pijlen wijzen altijd naar binnen. Het Domain kent niets van de andere lagen.");

D.mq = svg(640, 120,
  box(10, 30, 110, 54, 1, ["Producer", "stuurt bericht"]) +
  box(170, 30, 110, 54, 5, ["Exchange", "bepaalt de route"]) +
  box(330, 30, 110, 54, 2, ["Queue", "wachtrij (buffer)"]) +
  box(500, 30, 130, 54, 3, ["Consumer", "verwerkt, ack"]) +
  arrow(120, 57, 170, 57) + arrow(280, 57, 330, 57, "binding") + arrow(440, 57, 500, 57),
  "De producer wacht niet op de consumer: de queue vangt pieken op en houdt berichten bij als de consumer even uitvalt.");

D.cicd = svg(640, 170,
  box(6, 24, 92, 48, 1, ["Commit", "of pull request"]) + box(112, 24, 92, 48, 2, ["Build", "compileren"]) +
  box(218, 24, 92, 48, 2, ["Test + lint", "automatisch"]) + box(324, 24, 92, 48, 5, ["Artifact", "klaar pakket"]) +
  box(430, 24, 92, 48, 3, ["Deploy TEST", "controleren"]) + box(536, 24, 98, 48, 4, ["Deploy PROD", "live"]) +
  arrow(98, 48, 112, 48) + arrow(204, 48, 218, 48) + arrow(310, 48, 324, 48) + arrow(416, 48, 430, 48) + arrow(522, 48, 536, 48) +
  `<path d="M6 92 H310" class="br"/>` + txt(158, 112, "Continuous Integration (CI)") +
  `<path d="M6 126 H416" class="br"/>` + txt(211, 146, "Continuous Delivery: altijd klaar, maar een mens drukt op de knop") +
  `<path d="M430 92 H634" class="br"/>` + txt(532, 112, "Deployment: alles automatisch"),
  "Delivery en Deployment verschillen enkel in de laatste stap: handmatige goedkeuring of niet.");

D.pyramid = svg(640, 190,
  `<polygon points="320,10 400,64 240,64" class="b4"/>` + txt(320, 52, "E2E", "tt") +
  `<polygon points="240,70 400,70 450,124 190,124" class="b5"/>` + txt(320, 103, "Integratietests", "tt") +
  `<polygon points="186,130 454,130 520,184 120,184" class="b2"/>` + txt(320, 163, "Unit tests (veel, snel, goedkoop)", "tt") +
  txt(560, 40, "traag, duur") + txt(560, 170, "snel, goedkoop"),
  "Test pyramid: veel kleine unit tests onderaan, weinig trage end-to-end tests bovenaan.");

D.git = svg(640, 230,
  `<text x="6" y="30" class="lb2">main</text><line x1="80" y1="26" x2="630" y2="26" class="ln b"/>` +
  `<text x="6" y="80" class="lb2">hotfix</text>` +
  `<text x="6" y="130" class="lb2">release</text>` +
  `<text x="6" y="180" class="lb2">develop</text><line x1="80" y1="176" x2="630" y2="176" class="ln g"/>` +
  `<text x="6" y="215" class="lb2">feature</text>` +
  `<path d="M130 176 C150 200 150 210 175 210 H260 C285 210 285 190 300 176" class="ln o" fill="none"/>` +
  `<path d="M360 176 C380 150 380 130 400 126 H470 C500 126 500 46 520 26" class="ln o" fill="none"/>` +
  `<path d="M560 26 C575 50 575 76 590 76 C610 76 612 40 622 26" class="ln r" fill="none"/>` +
  `<circle cx="130" cy="176" r="5" class="dt"/><circle cx="300" cy="176" r="5" class="dt"/><circle cx="360" cy="176" r="5" class="dt"/><circle cx="520" cy="26" r="5" class="dt"/><circle cx="560" cy="26" r="5" class="dt"/>` +
  txt(215, 206, "feature/xyz", "lb") + txt(440, 118, "release/1.0", "lb") + txt(590, 98, "hotfix", "lb"),
  "Feature gaat naar develop, release gaat naar main (en terug naar develop), een hotfix start op main voor een dringende bug.");

D.flutter = svg(640, 190,
  box(10, 60, 180, 70, 1, ["Flutter-app", "pages + widgets"]) +
  box(250, 60, 150, 70, 5, ["Repository", "Firestore-paden"]) +
  box(460, 6, 170, 52, 2, ["Firebase Auth", "inloggen"]) +
  box(460, 70, 170, 52, 3, ["Cloud Firestore", "database (realtime)"]) +
  box(460, 134, 170, 52, 4, ["Cloud Storage", "foto's, bestanden"]) +
  arrow(190, 95, 250, 95) + arrow(400, 95, 460, 96, "Stream") + arrow(190, 78, 460, 34, "AuthService"),
  "De pagina's kennen geen Firestore-paden. Verandert het pad, dan pas je enkel de repository aan. StreamBuilder tekent de UI opnieuw bij nieuwe data.");

D.ar = svg(640, 110,
  box(6, 28, 130, 54, 1, ["Camera", "filmt de wereld"]) + box(176, 28, 140, 54, 5, ["Vuforia", "herkent image target"]) +
  box(356, 28, 120, 54, 2, ["Unity", "toont 3D-object"]) + box(516, 28, 118, 54, 3, ["Scherm", "AR-beeld"]) +
  arrow(136, 55, 176, 55) + arrow(316, 55, 356, 55) + arrow(476, 55, 516, 55),
  "Vuforia zoekt het doelbeeld in het camerabeeld, Unity plakt er het 3D-object op.");

D.sdlc = svg(640, 130,
  box(4, 30, 118, 60, 1, ["Before dev", "training, policy"]) + box(136, 30, 118, 60, 5, ["Design", "threat modeling"]) +
  box(268, 30, 118, 60, 2, ["Development", "SAST, SCA"]) + box(400, 30, 118, 60, 3, ["Deployment", "DAST, hardening"]) +
  box(532, 30, 104, 60, 4, ["Maintenance", "monitoring"]) +
  arrow(122, 60, 136, 60) + arrow(254, 60, 268, 60) + arrow(386, 60, 400, 60) + arrow(518, 60, 532, 60) +
  txt(320, 116, "Security hoort in elke fase, niet pas op het einde."),
  "");

D.wstg = svg(640, 100,
  box(6, 24, 150, 52, 1, ["Passive", "app gebruiken, info verzamelen"]) + box(196, 24, 150, 52, 5, ["Active", "11 categorieën testen"]) +
  box(386, 24, 110, 52, 4, ["Vinden", "kwetsbaarheden"]) + box(526, 24, 108, 52, 3, ["Rapport", "CVSS + fix"]) +
  arrow(156, 50, 196, 50) + arrow(346, 50, 386, 50) + arrow(496, 50, 526, 50), "");

D.mvvm = svg(640, 150,
  box(10, 50, 160, 56, 1, ["View", "XAML, enkel tonen"]) + box(240, 50, 160, 56, 5, ["ViewModel", "logica, commands"]) + box(470, 50, 160, 56, 2, ["Model", "data (service)"]) +
  arrow(170, 66, 240, 66, "binding") + arrow(240, 92, 170, 92, "notify") + arrow(400, 78, 470, 78),
  "De View kent het Model niet. Het ViewModel zit ertussen en meldt wijzigingen via INotifyPropertyChanged.");

D.agent = svg(640, 120,
  box(4, 30, 100, 54, 1, ["Gebruiker", "in Teams"]) + box(140, 30, 110, 54, 5, ["Bot", "Teams SDK"]) + box(286, 30, 120, 54, 2, ["Agent", "instructions + sessie"]) +
  box(442, 6, 190, 46, 3, ["Tool / API", "bv. Resto-API"]) + box(442, 66, 190, 46, 4, ["LLM", "OpenAI"]) +
  arrow(104, 57, 140, 57) + arrow(250, 57, 286, 57) + arrow(406, 48, 442, 30) + arrow(406, 66, 442, 88),
  "De agent beslist zelf wanneer hij een tool (functie) aanroept om echte gegevens op te halen.");

D.sqli = svg(640, 100,
  box(6, 22, 170, 54, 1, ["Invoer", "' OR 1=1 --"]) + box(236, 22, 200, 54, 4, ["Query wordt aaneengeplakt", "WHERE naam = '' OR 1=1 --'"]) + box(496, 22, 138, 54, 3, ["Database", "geeft alle rijen"]) +
  arrow(176, 49, 236, 49) + arrow(436, 49, 496, 49), "Oplossing: prepared statements, zodat invoer nooit als code wordt gelezen.");


D.scouts = svg(640, 250,
  box(10, 10, 190, 50, 1, ["React-client / Teams", "POST /api/chat"]) + box(250, 10, 150, 50, 5, ["Bot.API :5020", "cards bouwen"]) +
  box(450, 10, 180, 50, 2, ["Bot.Core", "AIAgent + 9 tools"]) + box(450, 100, 180, 50, 4, ["Azure OpenAI", "gpt-41-mini"]) +
  box(250, 100, 150, 50, 3, ["ScoutsUitleen API", ":5010, EF Core"]) + box(250, 190, 150, 50, 5, ["SQL Server", "LocalDB"]) +
  arrow(200, 35, 250, 35) + arrow(400, 35, 450, 35) + arrow(500, 60, 400, 112, "tools") + arrow(540, 60, 540, 100) + arrow(325, 150, 325, 190),
  "De bot bevat geen regels: die zitten in de API. Het model beslist zelf welke tool het oproept.");

D.defuse = svg(640, 170,
  box(6, 50, 150, 60, 1, ["Flutter-app", "menu, Firebase, lobby"]) + box(250, 50, 150, 60, 5, ["Unity + Vuforia", "AR-bom, modules"]) + box(494, 6, 140, 50, 2, ["Firestore", "scores, kamers"]) + box(494, 112, 140, 50, 3, ["Firebase Auth", "login"]) +
  arrow(156, 70, 250, 70, "sendToUnity") + arrow(250, 92, 156, 92, "SendToFlutter") + arrow(400, 66, 494, 32, "REST (token)") + arrow(156, 56, 494, 28) + arrow(100, 110, 494, 137),
  "Flutter en Unity sturen JSON-berichten naar elkaar. Unity schrijft de poging naar Firestore met een token van Flutter.");

D.grafiekje = svg(640, 130,
  box(6, 34, 110, 52, 1, ["feature/*", "PR + CI"]) + box(160, 34, 110, 52, 2, ["develop", "env: dev"]) + box(314, 34, 110, 52, 5, ["test", "env: test"]) + box(468, 34, 110, 52, 4, ["main", "env: prod"]) +
  arrow(116, 60, 160, 60, "PR") + arrow(270, 60, 314, 60, "PR") + arrow(424, 60, 468, 60, "PR") + txt(320, 112, "Gemergde PR: image, migraties, deploy API (Render) en Angular (Cloudflare Pages)"),
  "");

export function diagramFor(file, heading) {
  const f = file.toLowerCase(), h = heading.toLowerCase();
  if (f.includes("architecture")) {
    if (h.includes("clean")) return D.clean;
    if (h.includes("message")) return D.mq;
  }
  if (f.includes("ci-cd") || f.includes("ci/cd")) {
    if (h === "ci/cd") return D.cicd;
    if (h === "branching strategieën") return D.git;
    if (h === "testen") return D.pyramid;
  }
  if (f.includes("flutter") && h.startsWith("architectuur")) return D.flutter;
  if (f.includes("unity") && h.startsWith("wat is wat")) return D.ar;
  if (f.includes("sdlc")) {
    if (h.startsWith("sdlc")) return D.sdlc;
    if (h.startsWith("pentest-methodologie")) return D.wstg;
  }
  if (f.includes("kwetsbaarheden") && h.includes("sql injection")) return D.sqli;
  if (f.includes("challenge 1") && h.startsWith("mvvm")) return D.mvvm;
  if (f.includes("chatbot") && h.startsWith("microsoft agent")) return D.agent;
  if (f.includes("scoutsuitleen") && h.startsWith("architectuur")) return D.scouts;
  if (f.includes("defuse") && h.startsWith("architectuur")) return D.defuse;
  if (f.includes("grafiekje") && h.startsWith("ci/cd")) return D.grafiekje;
  return "";
}
