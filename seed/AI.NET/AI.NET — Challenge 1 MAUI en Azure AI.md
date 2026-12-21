---
title: AI.NET — Challenge 1 (MAUI, MVVM en Azure AI)
course: AI.NET
---
# AI.NET — Challenge 1: .NET MAUI-app met Azure AI (mondeling 6/1)

**Examen:** je legt jouw app uit tegenover de **Extra Requirements**. Elke challenge telt voor 50%. Haal je minder dan 8/20 op één challenge, dan is je totaal maximaal 9/20. Zorg dat je je eigen code (SplitSnap) kan uitleggen en tonen waar elk requirement zit.

## De Extra Requirements (check je app hier tegen)
1. **.NET MAUI + MVVM Community Toolkit**. De **code-behind blijft leeg.**
2. Eigen **Azure AI-model** gemaakt/getraind en geïntegreerd (meer dan één model mag, bv. Azure AI + OpenAI).
3. **Mooie, gebruiksvriendelijke interface.**
4. De app is gekoppeld aan een **eigen .NET API**: niet enkel lezen maar ook **schrijven**. Minstens **2 tabellen met een één-op-veel-relatie**, beide gebruikt in de app. **Layered architecture, Repository pattern, asynchroon werken.**
5. API en database **lokaal gehost**, via **Ngrok** (of iets gelijkaardigs) bereikbaar gemaakt.
6. **Meerdere pagina's**, met een **Navigation Service** en **Messages** om info door te geven (minstens 2 messages).
7. **Creatief** zijn, niet gewoon de SafariSnap-app kopiëren (dier vervangen door plant is niet genoeg).
8. **Naming conventions en code-richtlijnen** van de les volgen (ook voor mappen en klassen).

## .NET MAUI
- Cross-platform framework voor native mobiele en desktop-apps met **C# en XAML**, één codebase voor Android, iOS, macOS en Windows.
- Projectstructuur: `MauiProgram.cs` (startpunt, configuratie en DI), `App.xaml` (app-brede resources zoals kleuren en styles), `AppShell.xaml` (visuele structuur/navigatie), `MainPage.xaml` (UI) en `MainPage.xaml.cs` (code-behind).

## MVVM (Model - View - ViewModel)
- **Model**: de data. **View**: de UI in XAML. **ViewModel**: de logica en toestand voor de view.
- **Waarom?** Zonder MVVM kopieer je voortdurend waarden tussen UI en code-behind (sterke koppeling, moeilijk te onderhouden). Voordelen MVVM: **separation of concerns, testbaarheid, onderhoudbaarheid, herbruikbaarheid.**
- Kernbegrippen: **data binding** en **commands**.
- **INotifyPropertyChanged**: interface waarmee een object de UI verwittigt dat een property veranderd is. **ObservableObject** (MVVM Community Toolkit) is een basisklasse die dit al implementeert.
- **ObservableCollection** voor lijsten die de UI automatisch bijwerken.
- **Contract** (interface) tussen View en ViewModel instellen, bindings in de View (`{Binding ...}`).
- **Dependency Injection**: ViewModels en pagina's registreren in `MauiProgram.cs` en laten injecteren in de View (constructor). Zo zijn onderdelen los van elkaar.

## Data via een service (MVVM DataServices)
- Mock API (mockapi.io) of eigen API. Generieke interface **`IApiService`** met alle CRUD-methodes, geïmplementeerd door een generieke abstracte klasse `ApiService`, waarvan bv. `FriendDataService` erft.
- ViewModel praat met de service, niet rechtstreeks met HTTP.

## Navigatie en messages
- **Navigation object** beheert de navigatiestapel (`PushAsync` = naar pagina, `PopAsync` = terug).
- **Probleem**: een ViewModel dat `new DetailsPage()` aanmaakt kent de View (te sterke koppeling).
- **Oplossing**: interface **`INavigation`/NavigationService** met bv. `NavigateToDetailsAsync()` en `NavigateBackAsync()`, ingespoten via DI. De service vraagt de pagina aan de **service provider**.
- **Messenger service**: ViewModels sturen **messages** naar elkaar zonder een referentie naar elkaar te hebben (loskoppeling, testbaar, communicatielogica op één plaats).
  - Voorbeeld: `FriendSelected` (van lijst naar detail, geeft het gekozen item mee) en `RefreshFriends` (van detail naar lijst, lijst herladen).
  - Een **ObservableRecipient** is een basisklasse die berichten kan **registreren** (ontvangen). Ontvanger registreert met een callback, zender verstuurt (`Send`).
- Ook: **TabBar** voor hoofdnavigatie, validatie (niet bewaren zonder naam/telefoon/sport, foutmeldingen tonen).

## Azure AI Services
- **Azure Portal**, **Resource group** = container voor alle services van één oplossing.
- **Custom Vision**: beeldclassificatie. Stappen: project maken → afbeeldingen uploaden en **taggen** (vergeet de **negatieve voorbeelden** niet) → **trainen** → **testen** → **publiceren** → **Prediction API** gebruiken (`ClassifyImageAsync` in een service). In Android heb je **camera- en mediagallerij-rechten** nodig.
- **Object Detection** (Custom Vision): niet alleen wat er op de foto staat, maar ook **waar** (bounding boxes). Tag de objecten (bv. pumpkin), train en publiceer (HalloweenModel).
- **Document Intelligence**: haalt gestructureerde data uit documenten (PDF, scans, formulieren, bonnetjes). Documenten in een **Storage account** uploaden, **custom extraction model** maken, data **labelen**, trainen (bv. PatientReferral).
- **Meer services (geen training nodig)**: Computer Vision (**OCR**, Image Analysis), **Face API**, Speech, Language, **Translator**.
- **Verschil classificatie vs object detection vs OCR vs Document Intelligence** is een typische vraag.

## Mogelijke vragen
- Waarom MVVM en waarom blijft de code-behind leeg?
- Wat doet `ObservableObject`, `[ObservableProperty]`, `[RelayCommand]` (MVVM Toolkit)?
- Hoe werkt navigatie tussen pagina's zonder dat ViewModels de Views kennen?
- Waarom Messages? Welke 2 messages gebruikt jouw app?
- Hoe is jouw API gelaagd (Controller/Service/Repository), waarom async, waarom een Repository?
- Welk AI-model gebruik je, hoe trainde je het, welke tags/negatieven?
- Hoe bereikt je telefoon je lokale API (Ngrok)?

## Mijn app: SplitSnap
Voeg hier zelf aan toe (je kent het best): welke AI-service, welke tabellen (1-op-veel), welke 2 messages, hoe de navigatie werkt en wat creatief is.
