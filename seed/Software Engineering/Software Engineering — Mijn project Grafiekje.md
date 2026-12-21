---
title: Software Engineering — Mijn project: Grafiekje (schoolapp)
course: Software Engineering
---
# Software Engineering — Mijn project: Grafiekje (mondeling 7/1)

**Examen:** je trekt 3 vragen (Architecture, CI/CD, Project Management). Gebruik **jullie eigen project als voorbeeld**: een communicatie-app voor een lagere school (leerkrachten, ouders, kinderen), repo `SWE2627-School04`. Hieronder staat hoe jullie project in elk onderwerp past.

## 1. Het project in één minuut
- **Grafiekje** = communicatie-app voor een lagere school. Leerkrachten plaatsen **posts en foto's**, ouders volgen de klas van hun kind, de directie beheert accounts en het schooljaar.
- **Functies:** posts en foto's (collage en viewer), kalender, **oudercontact (conferences)**, afwezigheden, formulieren, **klaslijst importeren uit Excel**, gebruikersbeheer, nieuw schooljaar (zip van de foto's, daarna opruimen), instellingen.
- **Rollen:** onder andere leerkracht, ouder en directie. Eén account kan **leerkracht én ouder** zijn (hier is een test voor).
- **Team:** Maarten Ceulemans, Govart Peijnenborg, Tom Vandebroek, Yohnnys, Jonathan Yang, Ryano en Yorben.

## 2. Architectuur (Clean Architecture + DDD)
| Laag | Project | Taak |
|---|---|---|
| **Domain** | `Grafiekje.Domain` | Entities en regels: Post, Album, Photo, Form, ParentTeacherConference, Pupil, SchoolClass, Guardianship, AbsenceReport. Geen technologie. |
| **Application** | `Grafiekje.Application` | Use cases per onderdeel (Attendance, ClassImport, Content, Scheduling, SchoolYears, Users) en **interfaces** zoals `IPhotoFileStore`. |
| **Contracts** | `Grafiekje.Contracts` | Gedeelde request- en response-vormen. |
| **Infrastructure** | `Grafiekje.Infrastructure` | EF Core, **PostgreSQL**, repositories en de echte opslag. |
| **Api** | `Grafiekje.Api` | Endpoints, input en authenticatie met **Auth0**. |

- **Frontend:** **Angular** met mappen `core`, `shared` en `features` (auth, calendar, class-import, conferences, home, photos, posts, school-year, settings, users) en **Angular Material**. Elke feature heeft zijn eigen map, dus dit is **vertical slicing** aan de voorkant.
- **Backend per onderdeel:** de Application-laag is gegroepeerd per feature (Scheduling, Content, ...) en niet per technische laag.
- **DDD:** bounded contexts zoals Content, Scheduling, Attendance, Forms en SchoolOrganization. **Value objects** zoals `PersonName`, `TimeRange` en `Description`. **Entities** met een Id zoals `Pupil` en `Post`.
- **Voorbeeld van een invariant:** een oudercontact duurt **maximaal 8 uur** en twee contacten van dezelfde leerkracht **mogen niet overlappen**. Ouders boeken een tijdslot **wie eerst komt, eerst maalt**.
- **Dependency rule:** Domain kent niets van de rest. Een **Architecture-test** (`Grafiekje.Architecture.Tests`) controleert dat de lagen elkaar niet verkeerd kennen.
- **Opslag achter een interface:** foto's worden gelezen en verwijderd via `IPhotoFileStore`. De echte opslag is nog niet gebouwd; `NoPhotoFileStore` staat ertussen en weigert een zip van een jaar met foto's. Dat is het voordeel van een **port**: je bouwt de rest zonder de technische keuze al te maken.

## 3. CI/CD in jullie project
Eén workflow, `.github/workflows/ci-cd.yml`, met triggers `pull_request`, `push`, `merge_group` en `workflow_dispatch`.

1. **Controles bij elke PR:** frontend tests, backend tests, **lint**, **build** (zonder compiler- of analyzerwaarschuwingen), **Semgrep** (security-scan van backend, frontend en workflows) en een check dat de **API-container** bouwt.
2. **Merge gate:** een job die enkel slaagt als **alle** checks `success` zijn (failed, cancelled of skipped telt als gefaald).
3. **Alleen gemergde PR's deployen:** een stap controleert dat de gepushte commit het resultaat van een **gemergde PR** is. Een gewone push deployt niet.
4. **Omgeving volgt de branch:** `develop` geeft **dev**, `test` geeft **test**, `main` geeft **prod**.
5. **Image bouwen en bewaren:** de API wordt een **Docker-image** in **GHCR**; het digest wordt bewaard voor setup en **rollback**.
6. **Deploy:** secrets per **GitHub-environment** valideren, **EF Core-migraties** toepassen, de API op **Render** uitrollen en wachten tot hij live is, de **health check** (`/api/health`) doen en de Angular-build naar **Cloudflare Pages** zetten.
7. Een **concurrency-groep** per omgeving voorkomt dat twee deploys tegelijk lopen. Voor **prod** kan je goedkeuring van reviewers vragen.

- Database: **Neon** (PostgreSQL) met een **branch per omgeving**, dus aparte connectiestrings.
- Secrets staan **per omgeving in GitHub** en nooit in de repo.
- Je eigen rol: een groepsgenoot werkte de CI/CD-aanpassingen uit; in je eigen commits staat dat je CI/CD-wijzigingen terugdraaide omdat zij door hem werden uitgewerkt. Leg dus de **pipeline als geheel** uit, niet alsof jij elke stap schreef.

## 4. Project Management in jullie project
- **Gitflow** (`docs/git-workflow.md`): `main` is productie, `develop` is integratie. `feature/<naam>` start van `develop` en gaat terug via een **pull request** (CI moet slagen), daarna wordt de branch verwijderd. `release/<versie>` start van `develop` en gaat naar `main` en `develop`, met een **tag** (bv. `v1.0`). `hotfix/<versie>` start van `main`.
- **Releasen:** `feature/*` naar `develop` (dev), `develop` naar `test` (test) en `test` naar `main` (prod), telkens met een PR (`docs/release-naar-test-en-prod.md`).
- **Pull requests en reviews:** je repo heeft meer dan 125 PR's. Commits volgen **Conventional Commits** (`feat:`, `fix:`, `docs:`, `test:`, `refactor:`).
- **Testen (pyramid):** Domain-tests en Application-tests (snel), Architecture-tests, Infrastructure- en Api-tests met **PostgreSQL in Docker (Testcontainers)** en frontend-tests, lint en build. Zonder Docker worden de Infra/Api-tests lokaal overgeslagen, op CI zijn ze verplicht.
- **Documentatie:** `docs/` bevat Auth0-instellingen, import-formaat, Git-workflow en het release-stappenplan.

## 5. Mijn eigen bijdrage (volgens de git-geschiedenis)
- **Oudercontact (conferences):** leerkrachten plannen een conference (maximaal 8 uur, geen overlap) en voegen pauzes toe; ouders zien de conferences van hun kinderen, **boeken** en **annuleren** een tijdslot; leerkrachten zien wie op elk slot komt en kunnen een conference verwijderen of een boeking annuleren.
- **Home-pagina:** snelkoppelingen per rol, de nieuwste posts via een eigen endpoint `GET /api/posts/latest`, herinnering aan een conference twee weken vooraf en "zet in je agenda".
- **Gebruikersbeheer:** `GET /api/users` geeft een **pagina** mensen met zoeken en filteren op rol (met tellingen per rol); de pager is een **eigen component** die andere lijsten kunnen hergebruiken.
- **Klaslijst importeren:** preview van een Excel-bestand, kolommen kiezen, controleren en opslaan voor het huidige schooljaar; scholen, klassen, leerlingen en voogden opslaan; leerlingen koppelen aan hun klas zodat ouders de posts van die klas zien.
- **Foto's:** een collage en viewer bij posts.
- **Tests:** onder meer dat één account leerkracht én ouder kan zijn, en dat een leerkracht die ook ouder is geen accounts kan beheren.

## 6. Examenvragen en antwoorden
- **Leg de architectuur van jullie project uit.** Clean Architecture met vijf projecten: Domain (regels), Application (use cases en ports), Infrastructure (EF Core, PostgreSQL), Api (endpoints en Auth0) en Contracts. Angular-frontend met `core`, `shared` en `features`. Alles wijst naar binnen.
- **Welke DDD-begrippen zie je terug?** Bounded contexts (Content, Scheduling, Attendance), entities (Post, Pupil), value objects (PersonName, TimeRange) en invarianten (conference maximaal 8 uur, geen overlap).
- **Waarom een port (`IPhotoFileStore`)?** De Application kent enkel de interface. De echte opslag volgt later, en tijdelijk staat er een stand-in. Testbaar en wisselbaar.
- **Hoe garandeer je dat de lagen netjes blijven?** Met een Architecture-test die de afhankelijkheden controleert.
- **Wat gebeurt er als ik een PR open?** De workflow draait frontend- en backendtests, lint, build, Semgrep en de container-build; de merge gate laat enkel door als alles slaagt.
- **Wanneer wordt er gedeployd en waarheen?** Alleen na een **gemergde PR**. `develop` geeft dev, `test` geeft test, `main` geeft prod.
- **Wat is het verschil tussen delivery en deployment in jullie project?** Dev, test en prod worden automatisch na een merge uitgerold; voor prod kan je een handmatige goedkeuring (required reviewers) instellen. Dan is het delivery; zonder goedkeuring is het deployment.
- **Wat doe je bij een mislukte migratie?** De deployment stopt vóór de API wordt vervangen. Een rollback kan met het bewaarde image-digest.
- **Hoe beheer je secrets?** Als secrets en variabelen per GitHub-environment, nooit in code of image. De database-connectiestring is per omgeving anders (Neon-branch).
- **Welke branchingstrategie gebruiken jullie en waarom?** Gitflow: `main` productie, `develop` integratie, feature-branches via PR, release en hotfix met tags. Dat geeft een duidelijke route naar test en prod.
- **Hoe testen jullie?** Test pyramid: veel snelle unit tests (Domain, Application), architectuurtests, integratietests met PostgreSQL in Docker en frontendtests; alles ook op CI.
- **Wat deed jij zelf?** Zie punt 5: conferences, home-pagina, gebruikersbeheer met paginering en filters, klasimport en foto's.
- **Wat zou je anders doen?** Bijvoorbeeld de echte foto-opslag eerder bouwen, en CI/CD van meet af aan met het hele team afspreken.
