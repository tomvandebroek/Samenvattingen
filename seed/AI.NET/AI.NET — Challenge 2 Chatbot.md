---
title: AI.NET — Challenge 2 (Chatbot met agent en API)
course: AI.NET
---
# AI.NET — Challenge 2: transactionele chatbot (mondeling 6/1)

**Examen:** je legt je bot uit tegenover de **Extra Requirements**. Code + screenshots moeten uiterlijk **3/1** ingediend zijn (staat al ingediend), anders geen presentatie. Challenge 2 is jouw **ScoutsUitleen Bot** (Teams).

## Conversationeel vs transactioneel
- **Conversationeel**: de gebruiker begrijpen en in gewone taal antwoorden, uitleg geven (bv. uitleggen hoe je een afspraak boekt).
- **Transactioneel**: **tools** gebruiken om met externe systemen, databases of API's te werken en echt iets uit te voeren (bv. vrije tijdsloten opzoeken én een afspraak boeken).

## De Extra Requirements (check je bot hier tegen)
1. De bot is verbonden met een **eigen .NET API** (zoals vorig jaar): niet enkel lezen maar ook **schrijven**. Minstens **3 tabellen**, waarvan minstens 2 met een **één-op-veel-relatie**. Alle tabellen worden in de bot gebruikt. **Layered architecture, Repository pattern, async.**
2. Minstens **7 tool-functies** om met je API te praten. Een aantal haalt data op, minstens **één voegt data toe (minstens 5 velden)** en **één wijzigt data**.
3. Minstens **5 Adaptive Cards** met **afbeeldingen** (op Azure of een ander platform gehost) om de bot aantrekkelijk te maken.
4. **Creatief** zijn, niet gewoon de Restaurant Bot kopiëren (Table door Ticket vervangen is niet genoeg).
5. **Exact dezelfde projectstructuur als in de les**, drie solutions: **AzureBot-solution (EchoBot)**, **Bot-solution (Bot.API & Bot.Core)** en **API-solution**.
6. De AzureBot draait op **Azure** (je mag de bot van de lector gebruiken als je regio's niet ondersteund worden). **Teams** is het demo-platform. Teams ondersteunt niet alle soorten adaptive cards, dus goed testen.
7. De andere twee solutions draaien **lokaal** en worden met **Ngrok** blootgesteld aan de Azure Bot.

## Microsoft Agent Framework
- Open-source framework om **single-agent** en **multi-agent workflows** in .NET te bouwen. Ondersteunt: conversatiestatus en geheugen, **tool calling**, multi-agent (orchestratie), human-in-the-loop (gebruiker om input of goedkeuring vragen).
- Gebruikt **OpenAI** (API key in `appsettings.json`, nooit in de code of Git zetten).
- **Single agent chatbot**:
  - **Session** = geheugen van één gesprek. `/clear` start een nieuwe sessie.
  - **Instructions** = system prompt (rol en gedrag van de agent, bv. "je bent een piraat"). **Name** = interne naam (handig bij meerdere agents).
  - Van rol wisselen (`/role joker`): maak een **nieuwe sessie**, anders beïnvloedt de oude geschiedenis de antwoorden.
- **Multi-agent workflow**: elke agent doet één deel van een groter geheel, een workflow coördineert en geeft resultaten door. Voorbeeld: Summarizer → Translator → Keyword → JSON formatter. Soorten: **sequentieel**, **workflow** en **conditioneel** (bv. sentiment-agent: positief of negatief → andere agent).

## Tools (functies die de AI kan aanroepen)
- Een **tool** = klasse met functies (C#-code: API aanroepen, bestand lezen, e-mail sturen).
- `[Description("...")]` beschrijft de functie voor het model. **Het model beslist** welke functie aangeroepen wordt, **niet het framework**. Het framework zorgt enkel voor de communicatie tussen je app, je tools en het AI-model.
- Tools registreren bij de agent. Voorbeelden uit de les: WeatherTool (Open-Meteo API), LightsTool (lijst van lichten, aan/uit, toevoegen/verwijderen, opslaan in JSON), RestaurantTool.

## Een API integreren (Resto-voorbeeld)
- Keten: **Gebruiker → OpenAI (Agent Framework) → RestaurantTool → REST API → database**. De tool is de **brug tussen LLM en REST API**.
- Functies: `GetCategories`, `GetDishes(categoryId)`, `MakeReservation`. Afbeeldingen staan in een **Azure Storage container**.

## Front-end en back-end
- **Bot.API** (ASP.NET Core Web API: DTO's, controller, CORS, Swagger) → **Bot.Core** (class library met **Tools** en **AgentChatService**) → **Resto.API**.
- **Dependency Injection**: de `AIAgent` en `AgentChatService` worden als **singleton** geregistreerd (één gedeelde instantie voor de hele applicatie). De agent wordt automatisch in de service geïnjecteerd.
- **Sessies** per gebruiker bijhouden. **CORS** laat de React-client de API aanroepen.

## Adaptive Cards
- **Adaptive Cards** = Microsoft-technologie voor kaarten in JSON (Teams). Twee manieren: **JSON-cards** (bv. WelcomeCard.json) en **C#-cards** (builders zoals `DishesCardBuilder`, `ReservationCardBuilder`).
- Aanpak: de agent moet **gestructureerde JSON** teruggeven (je dwingt dat af in de **instructions en tool-descriptions**: "Do not add any extra text outside the JSON"), die wordt **gedeserialiseerd** en door een **CardBuilder** omgezet in een Adaptive Card.
- Teams ondersteunt niet alles (bv. actieknoppen vragen speciale afhandeling).

## Microsoft Teams SDK en hosting
- **Teams SDK**: pakketten om agents voor Teams te bouwen (authenticatie, event routing).
- **Probleem**: 40 studenten = 40 app registrations. **Oplossing**: **1 app registration + een API Gateway** (GatewayBot) op Azure die verkeer doorgeeft aan je lokale bot via **Ngrok**.
- **Ngrok**: installeren, auth token instellen, je lokale Web API (`/api`) exposen.

## Mogelijke vragen
- Wat is het verschil tussen een gewone chatbot en een agent met tools?
- Wie beslist welke tool wordt aangeroepen? (het model)
- Waarom `[Description]`? Waarom singleton? Wat is een session?
- Hoe krijg je JSON uit de agent en hoe wordt het een Adaptive Card?
- Leg de drie solutions en hun taak uit. Hoe bereikt Azure je lokale bot?
- Welke 7 tools heeft jouw bot en welke voegt/wijzigt data?

> Mijn eigen bot staat uitgewerkt in de aparte samenvatting **Mijn project: ScoutsUitleen Bot** (architectuur, tools, cards, examenvragen met antwoorden).
