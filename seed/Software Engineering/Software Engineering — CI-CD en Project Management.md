---
title: Software Engineering — CI/CD en Project Management
course: Software Engineering
---
# Software Engineering — CI/CD en Project Management (mondeling 7/1)

Bij CI/CD en Project Management krijg je **scenariovragen**. Je mag voorbeelden uit je eigen team gebruiken. Uitleggen **waarom** is belangrijker dan commando's kennen. Bij CI/CD krijg je soms een **workflow** (YAML) en moet je uitleggen hoe ze van begin tot einde werkt en waarom elke stap nodig is.

## CI/CD

### Continuous Integration (CI)
Bij elke wijziging wordt automatisch gecontroleerd of alles nog werkt: **bouwen, linten, testen** en security-scan. Zo vind je fouten vroeg, voor ze in de gedeelde code komen.

- **Trigger** (`on:`): wanneer start de workflow? Bij een `pull_request`, een `push`, een merge queue of manueel (`workflow_dispatch`).
- **Jobs**: onderdelen van de workflow, elk op een eigen runner (`runs-on: ubuntu-latest`). Ze draaien standaard **parallel**. Met `needs:` leg je afhankelijkheden vast. Elke job installeert zijn eigen dependencies.
- **Steps**: de stappen in een job (checkout code, Node/.NET installeren, `npm ci`, `dotnet test`, ...).
- In ITF Pulse zijn er 5 checks: **Frontend tests, Backend tests, Lint, Build, Semgrep (security)**. Een **merge gate** job laat de pipeline enkel slagen als alle 5 `success` zijn (failed, cancelled of skipped = gate faalt).
- **Waarom lint?** Snelle feedback over codekwaliteit en stijlafspraken (ESLint, ook toegankelijkheid zoals `alt` bij afbeeldingen) voor de review begint. `--max-warnings=0`: één warning laat de check falen. Prettier = enkel opmaak.
- **Waarom build?** Bewijst dat alles compileert en dat de container-image gebouwd kan worden.
- **Waarom tests?** Een kapotte regel, API of database-mapping faalt vóór de deployment.
- `npm ci` (exacte versies uit het lockfile) i.p.v. `npm install`: reproduceerbaar.

### Continuous Delivery vs Continuous Deployment
- **Continuous Delivery**: elke goedgekeurde wijziging is automatisch **klaar om te releasen**, maar een mens beslist (bv. goedkeuring op een environment).
- **Continuous Deployment**: elke wijziging die alle checks haalt wordt **automatisch live gezet**, zonder menselijke stap.
- **Deployment-trigger** in onze pipeline: enkel een push van een **gemerged PR** op een release-branch. Een gewone directe push of een PR zelf deployt niet.

### Deployen: wat gebeurt er?
1. Build en **publiceer** de API als Docker-image in een registry (GHCR). Frontend (Angular) wordt gebouwd met de juiste API-URL van de omgeving en gehost (Cloudflare Pages).
2. **Authenticatie en secrets**: wachtwoorden en API-keys staan als **secrets/variables** in GitHub (per environment), **nooit in de code of image**. Configuratie komt via environment variables (bv. connection string, CORS-origins).
3. **Database-migraties**: de API-container draait met `--migrate`, past EF Core-migraties toe en stopt. **Een mislukte migratie stopt de deployment.** Dan pas API deployen, health-check (`/api/health`) en daarna de frontend.
4. Een **half afgewerkte deployment** (bv. nieuwe database maar oude API) is gevaarlijk: daarom volgorde + checks, en let op dat je schema-wijzigingen compatibel houdt. Bij een mislukte stap: uitzoeken waar de run stopte, niet blindelings opnieuw draaien. Herstel = vorige image opnieuw uitrollen (rollback) of een corrigerende migratie.

### DEV, TEST en PROD
- **DEV**: ontwikkelen en snel uitproberen, mag stuk gaan.
- **TEST** (staging): lijkt op productie, om te controleren vóór de release (door testers/klant).
- **PROD**: de echte gebruikers, enkel stabiele, geteste versies.
- Wat verschilt: aparte database (Neon-branch), eigen API-service, eigen frontend, eigen secrets en URL's. Zo kan een test of fout nooit de echte data raken.
- Wijzigingen gaan veilig door de omgevingen: eerst DEV, dan TEST, dan PROD, telkens met dezelfde image (geen aparte build per omgeving), en eventueel een goedkeuring bij PROD.

### Containers (kort)
Docker-image = pakket met de app en alles wat ze nodig heeft, draait overal hetzelfde. Database in een container heeft een **volume** nodig, anders is de data weg als de container herstart. Frontend-container (Nginx) heeft een SPA-fallback nodig (routes zoals `/products` geven `index.html`).

## Project Management

### Branching strategieën
Een **branching strategy** = afspraken over wanneer je een branch maakt, hoe hij heet en waar hij naartoe gemerged wordt. Waarom: **stabiliteit en isolatie** (halve features breken `main` niet), **voorspelbaarheid**, **release-beheer** en **team-afstemming**.

**Gitflow** (Vincent Driessen): geschikt voor geplande releases en meerdere versies in productie.

| Branch | Gemaakt van | Gemerged in | Doel |
|---|---|---|---|
| `main` (blijvend) | | | Stabiele productiecode, release-tags |
| `develop` (blijvend) | | | Integratie voor de volgende release |
| `feature/*` | develop | develop | Eén functie in isolatie |
| `release/*` | develop | main én develop | Release voorbereiden: enkel bugfixes en polish, **geen nieuwe features** |
| `hotfix/*` | main | main én develop | Dringende fix voor een bug in productie |

- Nadeel van Gitflow: extra branches = meer coördinatie; voor continu leveren is een eenvoudiger model beter. Lange feature-branches stellen feedback uit en geven veel conflicten: hou ze klein.
- Merge-soorten: **fast-forward**, **three-way merge** (merge commit), **merge conflict** (zelfde regel aangepast: je moet het bedoelde gedrag kiezen, niet enkel de markers weghalen, en daarna opnieuw testen).
- Commit = lokale snapshot, push = delen met remote, pull request = voorstel om te mergen. Gebruik duidelijke commit-berichten (`feat: enforce post content limit`).

### Pull requests
- Een PR laat anderen **reviewen** voor de code in de gedeelde branch komt en toont de **checks** (CI).
- Een goede PR legt uit: welk probleem, welk resultaat, hoe getest.
- Beschermde branches eisen een PR en geslaagde checks. Voordelen: minder bugs, kennisdeling, minder integratieproblemen. Reviewers vragen o.a.: heeft de regel een duidelijke eigenaar, kan de aanroeper ze omzeilen, wat bij een fout?

### Testen
- **Waarom?** Vertrouwen: een kapotte regel wordt gevonden vóór de deployment, en je kan veilig aanpassen.
- **Test-piramide** (veel onderaan, weinig bovenaan):
  - **Unit tests**: één klein stuk in isolatie, snel (domeinregels, value objects).
  - **Integratietests**: onderdelen samen, bv. API-endpoint of database-mapping met echte PostgreSQL.
  - **End-to-end (E2E) tests**: een volledig scenario door de UI heen (bv. Playwright), traag maar dicht bij de gebruiker.
- **Frontend-tests**: componenten, formulieren, foutafhandeling. **Backend-tests**: domain, application (use cases), API en persistentie.
- **Ontwikkelworkflow**: automatische tests + CI zorgen voor **consistente kwaliteit** bij elke PR, niet enkel "bij mij werkt het".

### Database-migraties in teamverband (EF Core)
- `Add-Migration` maakt de bestanden, `Update-Database` past ze toe. Commit model, migratiebestanden en snapshot **samen**.
- Na een pull: `Update-Database`. Nooit een gedeelde migratie met de hand verwijderen: voeg een **corrigerende migratie** toe. Pas bij het wisselen van branch op dat de database het schema van de andere branch niet kent.

## Examenvallen
- Verwar **delivery** (mens beslist) en **deployment** (automatisch) niet.
- Secrets horen nooit in code of image.
- Een release-branch krijgt geen nieuwe features, enkel fixes.
- Leg altijd uit **waarom** (stabiliteit, kwaliteit, snelle feedback, veilig terugdraaien).
