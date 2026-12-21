---
title: AI.NET — Mijn project: ScoutsUitleen Bot (Challenge 2)
course: AI.NET
---
# AI.NET — Mijn project: ScoutsUitleen Bot (mondeling 6/1)

**Examen:** je legt je bot uit en ze toetsen hem aan de Extra Requirements van Challenge 2. Leg altijd uit **wat** je deed, **waarom** en wat **creatief** is. Alles hieronder komt uit je eigen code en README.

## 1. Wat doet mijn bot?
Een **transactionele** chatbot voor **Scouts Eversel**: leden en andere jeugdbewegingen bekijken materiaal (tenten, kookgerief, ...), checken of het vrij is, en kunnen **reserveren, wijzigen en annuleren**.

- **Conversationeel** = enkel praten en uitleg geven. **Transactioneel** = de bot voert ook acties uit (iets in de database toevoegen of wijzigen). Mijn bot is transactioneel.
- Ik gebruik de aanvaarde alternatieve werkwijze: een **eigen React-chatclient** praat via ngrok met mijn Bot Web API, omdat de Teams-bot van de docent op mijn account de fout "niet gemachtigd" gaf (tenantbeleid). Er is ook een **Teams-proxybot** die berichten doorstuurt naar dezelfde Bot API.
- Meerwaarde van mijn eigen client: echte **formulieren** in adaptive cards (naam, e-mail, aantal, datumkiezers), werkende knoppen, "nieuw gesprek", typ-indicator en gsm-weergave.

## 2. Architectuur
Van gebruiker tot database, stap voor stap:

1. De **React-client** (of Teams) stuurt `POST /api/chat` met `{sessionId, message}`.
2. **Bot.API** (ASP.NET Core, poort 5020) geeft het bericht aan Bot.Core en bouwt van het antwoord een **adaptive card**.
3. **Bot.Core** (Microsoft Agent Framework): een **AIAgent** met instructies en **9 tools**, plus `AgentChatService` voor het geheugen per sessie.
4. De agent roept via de tools mijn eigen **ScoutsUitleen API** aan (poort 5010), die met **EF Core** praat met **SQL Server LocalDB**.
5. Het **taalmodel** is Azure OpenAI (`gpt-41-mini`). Afbeeldingen staan in **Azure Blob Storage**.

| Map | Wat zit erin |
|---|---|
| `API/` | Domain (entities), Contracts (repository-interfaces), Infrastructure (DbContext, repositories), API (controllers, services, DTO's, AutoMapper). Alles async. |
| `Bot/` | **Bot.Core**: agent, instructies, `ScoutsTool`, `AgentChatService`. **Bot.API**: `api/chat` en de 7 card builders. |
| `AzureBot/` | `TeamsBot.ProxyBot` (Teams SDK): stuurt Teams-berichten door naar Bot.API. |
| `Client/` | React + Vite chatclient met adaptive cards. |

- **Idee:** de bot zelf bevat geen bedrijfslogica. De API bewaakt de regels, de bot vertaalt enkel gewone taal naar API-calls.

## 3. Database (3 tabellen, 2 één-op-veel-relaties)
- **Category**: Id, Name, Description, ImageUrl. Eén categorie heeft veel items.
- **Item**: Id, Name, Description, TotalQuantity, ImageUrl, CategoryId. Eén item heeft veel reservaties.
- **Reservation**: Id, BorrowerName, Email, Group, Quantity, StartDate, EndDate, Status, ItemId.

**Beschikbaarheid** = `TotalQuantity` min de som van alle **niet-geannuleerde** reservaties die overlappen met de gevraagde periode (`ReservationRepository.GetReservedQuantityAsync` en `ReservationService`).

- **Regels in de API** (`ReservationService`): einddatum niet voor de startdatum, geen startdatum in het verleden, maximaal 60 dagen, aantal niet groter dan wat vrij is, geannuleerde reservaties kan je niet meer wijzigen.
- Bij **wijzigen** telt de reservatie zelf niet mee in de berekening, anders blokkeer je jezelf.

## 4. De 9 tools (ScoutsTool)
Een **tool** is een C#-functie met `[Description]`. Het **model beslist zelf** welke tool het oproept; de beschrijving vertelt het waarvoor ze dient. Het framework zet JSON van het model om naar C#-parameters en het resultaat terug naar JSON.

| Tool | Soort | API-call |
|---|---|---|
| GetCategories | lezen | `GET api/categories` |
| GetItemsByCategory | lezen | `GET api/categories/{id}/items` |
| SearchItems | lezen | `GET api/items?search=` |
| GetItemDetails | lezen | `GET api/items/{id}` |
| CheckAvailability | lezen | `GET api/items/{id}/availability?from=&to=` |
| GetReservationsByEmail | lezen | `GET api/reservations?email=` |
| CreateReservation | **toevoegen (7 velden)** | `POST api/reservations` |
| UpdateReservation | **wijzigen** | `PUT api/reservations/{id}` |
| CancelReservation | **wijzigen** | `PATCH api/reservations/{id}/cancel` |

- De 7 velden van een reservatie: **naam, e-mail, groep, item, aantal, startdatum, einddatum**.
- Een tool geeft nooit `null` terug (lege lijst), en bij een fout krijgt het model `success = false` zodat het in gewone taal een alternatief kan voorstellen.
- `Uri.EscapeDataString` maakt zoektermen met spaties veilig voor de URL.

## 5. Instructies (system prompt) en geheugen
- De **instructies** (`Instructions.cs`) zeggen wie de bot is, de regels en het **antwoordformaat**. De datum van **vandaag** zit erin, zodat "volgend weekend" kan omgerekend worden naar echte datums.
- **Regels** zijn onder meer: gebruik ALTIJD de tools en verzin niets, onthoud wat de gebruiker al zei, vraag nooit in gewone tekst naar reservatiegegevens (geef dan het formulier), en leg fouten uit in gewone taal.
- **Force JSON** (zoals in de les): voor bepaalde antwoorden vraagt de prompt een vaste JSON met een sleutel. `ChatController` herkent die sleutel (`HasKey`) en bouwt de juiste card. Gewone vragen of fouten blijven gewone tekst.
- **Geheugen:** `AgentChatService` houdt per `sessionId` een eigen **AgentSession** bij in een `ConcurrentDictionary` (veilig als de service een singleton is en meerdere gebruikers tegelijk typen). Daarom begrijpt de bot "ik wil er 2 reserveren". `/reset` start een nieuw gesprek.

## 6. Adaptive cards (7 card builders)
- **Welkom** (`welcome`), **Categorieën** (`categories`), **Items** (`items`), **Itemdetail met beschikbaarheid** (`item`), **Reservatieformulier** (`reservationForm`), **Bevestiging** (`reservation`) en **Mijn reservaties** (`reservations`).
- De sleutel in de JSON bepaalt welke builder gebruikt wordt. Lukt het bouwen van een card niet, dan valt de controller terug op de gewone tekst (`answer`).
- Knoppen werken als *messageBack* (zoals in Teams) en het formulier werkt met een submit.
- **Waarom cards?** Ze zijn overzichtelijker dan tekst en laten de gebruiker klikken in plaats van typen.

## 7. Waarom dit creatief is
- **Echt formulier in de chat** met voorinvulling: de bot vult alles in wat de gebruiker al zei.
- **Beschikbaarheid per periode** met overlappende reservaties, en uitleg als er te weinig vrij is.
- **Eigen React-client** voor gsm, met typ-indicator en foutmeldingen.
- **Foto's uit Azure Blob Storage** in de cards.
- **Veiligheid:** de API-key staat in `appsettings`, nooit in de code of in Git.

## 8. Examenvragen en antwoorden
- **Wat is het verschil tussen een conversationele en een transactionele bot?** Conversationeel praat enkel. Transactioneel voert acties uit via tools en API's (reserveren, wijzigen, annuleren).
- **Wat is een tool en wie beslist wanneer hij gebruikt wordt?** Een C#-functie met beschrijving. Het taalmodel beslist zelf, op basis van de beschrijvingen.
- **Waarom roept de bot de API aan en praat hij niet rechtstreeks met de database?** Zo blijven de regels (periode, beschikbaarheid) in één plaats en kan ook een andere client de API gebruiken. Dit is **separation of concerns**.
- **Hoe onthoudt de bot het gesprek?** Via een `AgentSession` per `sessionId` die de geschiedenis bijhoudt.
- **Hoe weet de bot wat "volgend weekend" is?** De datum van vandaag staat in de instructies; de bot rekent zelf om naar `yyyy-MM-dd`.
- **Hoe kom je van een antwoord van het model tot een card?** Het model antwoordt in vaste JSON, `ChatController` herkent de sleutel en een card builder maakt de Adaptive Card.
- **Wat als er te weinig materiaal vrij is?** De API weigert (aantal groter dan vrij), de tool geeft een fout terug en de bot legt uit hoeveel er vrij is.
- **Waarom een eigen chatclient?** De Teams-bot gaf op mijn account een tenantfout. De alternatieve werkwijze was toegelaten en de Bot Web API is niet aangepast.
- **Wat gebeurt er bij een fout in de bot?** `ChatController` vangt het op en antwoordt "Oei, er liep iets mis, probeer het nog eens".
- **Waar staan je geheimen?** In `appsettings.json` (lokaal, niet in Git). De Azure OpenAI-resource heeft een eigen endpoint; leeg endpoint = rechtstreeks OpenAI.
- **Hoe start je alles voor de demo?** `START.bat` start de API, Bot.API en ngrok; open de ngrok-URL op de gsm.

## Demo-scenario
1. Open de client: welkomstkaart. Knop "Toon de categorieën", dan "Tenten".
2. "Hebben jullie volgend weekend 3 patrouilletenten vrij?" geeft itemdetail met beschikbaarheid.
3. "Ik wil er 2 reserveren" geeft het formulier. Vul in en klik Reserveren, dan de bevestigingskaart.
4. "Mijn reservaties", daarna Wijzigen ("zet het op 1 stuk"), daarna Annuleren.
5. Toon een fout: "10 seniortenten" en de bot legt uit dat er maar 2 zijn.
