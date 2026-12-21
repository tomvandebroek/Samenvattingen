---
title: Software Engineering — Architecture
course: Software Engineering
---
# Software Engineering — Architecture (mondeling 7/1)

**Examen:** je trekt 3 vragen (Architecture, CI/CD, Project Management), 30 min voorbereiden op papier (geen laptop), dan 10-15 min uitleggen. Ze willen vooral het **waarom** weten, niet het "hoe typ je dat". Leg bij elk onderwerp uit: wat is het, waarom doen we het, voordelen en nadelen.

## 1. Domain-Driven Design (DDD)
Idee: de software moet de echte wereld (het domein) volgen, met dezelfde woorden als de mensen die het domein kennen.

- **Domain**: het stuk echte wereld waar je software over gaat (bv. ITF Pulse = sociaal platform voor de IT Factory).
- **Subdomain**: een deel van dat domein.
- **Bounded context**: een afgebakend deel van het model waar de woorden één duidelijke betekenis hebben en eigen regels gelden. ITF Pulse heeft er 3: *Identity & Profile* (User, Profile, Email), *Content* (Post, Comment, PostContent) en *Notifications* (Notification).
- **Ubiquitous language**: iedereen (klant, team, code, tests) gebruikt dezelfde woorden. "Een student voegt een comment toe aan een post" wordt in code `AddComment(...)` en in een test "Comment added".
- **Entity**: object met een **identiteit** (ID). Blijft dezelfde ook als eigenschappen veranderen (User 42 hernoemt, blijft User 42).
- **Value object**: wordt bepaald door zijn **waarde**, geen eigen ID. Twee `CommentContent("Thanks!")` zijn gelijk. Voorbeelden: Email, PostContent, FileSize.
- **Aggregate**: groepje objecten dat samen als één geheel behandeld wordt.
- **Aggregate root**: het ene object waar je langs moet om iets in het aggregate te veranderen. `Post` is de root, `Comment`s zitten erin. Je roept `Post.AddComment(...)` aan en niet `Comments.Add(...)`, zodat de regel niet omzeild kan worden.
- **Invariant**: regel die **altijd** moet kloppen (bv. een gesloten post accepteert geen comments, PostContent is niet leeg en max 2000 tekens, een Post heeft een auteur en een aanmaaktijd).
- **Domain event**: een feit dat gebeurd is (`CommentAdded`). Het kan in een andere context een actie starten (Notifications maakt dan een notificatie).
- Een verbinding tussen objecten betekent niet dat het één groot object moet zijn (Post verwijst naar de auteur met `AuthorId`, niet naar het hele User-object).
- Voordelen: software past bij de business, duidelijke communicatie, complexiteit onder controle, regels moeilijk te omzeilen, makkelijk te testen zonder database.

## 2. Clean Architecture
Idee: de **kern (Domain)** kent niets van technologie (geen EF Core, geen HTTP). Alles wijst naar binnen: de **dependency rule** = afhankelijkheden gaan altijd van buiten naar binnen.

| Laag | Wat zit erin |
|---|---|
| **Domain** | Entities, value objects, aggregates, business rules. Geen NuGet-pakketten nodig. |
| **Application** | Use cases (bv. `CreatePost`, `AddComment`), commands/handlers, **interfaces/ports** (bv. `IPostRepository`, `IClock`). Orkestreert: laadt, laat Domain beslissen, bewaart. |
| **Infrastructure** | Technische details: EF Core, database, repositories, S3-opslag, e-mail. Implementeert de ports (= **adapters**). |
| **Presentation / API** | Controllers/endpoints, request/response (contracts), validatie van input. |

- **Port** = interface in Application ("ik heb iets nodig dat posts bewaart"). **Adapter** = implementatie in Infrastructure (`PostRepository` met EF Core).
- **Repository**: verbergt hoe data bewaard wordt, de Application vraagt enkel aan de interface.
- **Wie doet wat?** API: HTTP + input. Application: workflow ("wat moet er gebeuren"). Domain: regels ("wat mag"). Infrastructure: opslag ("hoe bewaren").
- Waarom: **testbaar** (Domain testen zonder database), **onderhoudbaar** (database of framework wisselen zonder de regels aan te raken), duidelijke verantwoordelijkheden = **separation of concerns**.
- Voorbeeld flow: API ontvangt request → Application laadt Post → Post controleert regels → Application bewaart → API geeft response. "Application coördineert, Post beslist." De user-ID komt uit de vertrouwde identiteit, niet uit het request.
- Verschil DDD vs Clean Architecture: DDD zegt *wie de regel bezit* (Post). Clean Architecture zegt *waar het staat* (Post weet niets van EF Core).

## 3. Horizontale vs verticale slices
- **Horizontaal**: je organiseert per laag (alle controllers samen, alle services samen, alle repositories samen). Een nieuwe feature raakt overal een stukje.
- **Verticaal (vertical slice)**: je organiseert per **feature** (bv. `CreatePost` bevat request, validator, handler, endpoint). Alles van één feature zit bij elkaar.
- Voordelen verticaal: hoge cohesie, minder "god services", makkelijk een feature toevoegen/verwijderen, teams kunnen parallel werken. Nadeel: je kan code dupliceren, en je moet nog altijd de regels van lagen respecteren.
- Ze **vullen elkaar aan**: Clean Architecture bepaalt de **richting van afhankelijkheden**, vertical slicing bepaalt de **groepering per feature**.
- Voorbeeld "nieuwe feature" (Product Reviews) in Nx-monorepo: een nieuwe feature-map/lib maken met data-access (service/state), de feature (smart component) en een UI-lijst (dumb component), daarna routes en API-aanroep koppelen.
- Waarom een **monorepo (Nx)**: één repo voor frontend en meerdere libs, gedeelde code en configuratie, één build/test-pipeline, makkelijker refactoren en consistente versies; Nx bouwt/test enkel wat veranderd is.

## 4. Message queues (RabbitMQ)
Waarom asynchroon? Eén post van iemand met 10.000 volgers = 10.000 feed-updates. Je wil niet dat de gebruiker daarop wacht. Je **bewaart de post, zet werk in een queue en antwoordt meteen**. Workers doen de rest later (de post verschijnt iets later in de feeds).

- **Producer**: stuurt berichten. **Consumer/worker**: verwerkt ze. **Broker**: RabbitMQ zelf.
- **Exchange**: ontvangt berichten van de producer en verdeelt ze. **Queue**: bewaart berichten tot ze verwerkt zijn. **Routing key**: label op het bericht. **Binding**: koppeling exchange → queue via een routing key.
- Route: Sender → Exchange → (binding met routing key) → Queue → Receiver.
- **Ready** = bericht wacht op levering. **Unacked** = bericht is geleverd maar nog niet bevestigd. Ready = 0 betekent niet dat alles verwerkt is!
- **Acknowledgement (ack)**: de consumer bevestigt **na verwerking**. Zonder ack wordt het bericht bewaard.
- **Prefetch 1**: maximaal 1 niet-bevestigd bericht per consumer.
- **Redelivery**: crasht een consumer vóór de ack, dan geeft RabbitMQ het bericht aan een andere consumer. (Een bericht kan dus meer dan één keer aankomen, maak verwerking veilig bij herhaling.)
- **Pieken opvangen**: de queue vangt een piek op (buffer). Extra workers delen het werk uit dezelfde queue (binnen de capaciteit van de database).
- Voordelen: loskoppeling, schaalbaarheid, betrouwbaarheid. Nadeel: data is niet meteen overal up-to-date (eventual consistency), extra complexiteit.

## 5. File storage (case study)
- **Metadata in de database, bytes in object storage (S3/MinIO)**. Gelinkt via een gegenereerde `StorageKey` (GUID-pad zoals `uploads/2026/12/abc.pdf`). Nooit `byte[]` of `Stream` in het Domain.
- Waarom niet op de server-schijf: path traversal (`../../appsettings.json`), naamconflicten, server is niet meer stateless (andere instantie ziet het bestand niet, bestanden weg na deployment).
- Waarom niet in de database (VARBINARY): zwaar, grote back-ups, trage connecties.
- Waarom niet base64 in JSON: +33% groter en geheugenproblemen.
- **Bucket blijft privé.** Enkel de backend heeft de S3-sleutels, nooit de Angular-app.
- **Presigned URL**: tijdelijke URL, ondertekend door de backend, vastgelegd op bucket + key + HTTP-methode + content-type + vervaltijd. Verander je 1 byte → 403.
- Twee manieren om te uploaden:
  1. **Via de server (streaming)**: bestand gaat browser → API → S3. Prima voor kleine bestanden, maar de API wordt de bottleneck (bytes passeren 2x). Altijd streamen, nooit `.ToArray()` (Large Object Heap).
  2. **Claim-check met presigned URL**: Initiate (rij met status `PendingUpload` + presigned PUT-URL) → browser uploadt rechtstreeks naar S3 → Confirm (API controleert met `HeadObject` of het bestand bestaat, met juiste grootte/ETag) → status `Available`. Betere keuze voor grote bestanden.
- **Validatie bij upload**: toegestane content-types (allowlist, geen blocklist), maximale grootte (100 MB), geen lege bestanden, veilige bestandsnaam (Value Object `FileName`).
- **Levenscyclus** van `StoredFile`: PendingUpload → Available → Deleted. Confirm is idempotent (veilig bij herhaling).
- **Opruimen**: bij Delete → domain event `FileDeleted` → blob in S3 verwijderen. Abandoned uploads (gebruiker sluit tab halfweg): een achtergrondtaak ruimt `PendingUpload`-rijen ouder dan 30 min op.
- Compensating rollback: lukt de database niet na de upload, dan wordt de blob weer verwijderd (om "orphans" te vermijden).
- Productie: antivirus-quarantaine, multipart bij >100 MB, wisselen van lokaal MinIO naar echte cloud S3 via configuratie.
- Locatie in Clean Architecture: **opslagimplementaties horen in Infrastructure** (`IBlobStorage` is de port in Application).

## Examenvallen
- "Vertel mij hoe je dit zou aanpakken in feature X" → antwoord altijd per laag: wat zit in Domain, Application, Infrastructure, API en **waarom**.
- Voordelen én nadelen/trade-offs noemen.
- Verwar DDD niet met Clean Architecture (regels bezitten vs. verantwoordelijkheden scheiden).
