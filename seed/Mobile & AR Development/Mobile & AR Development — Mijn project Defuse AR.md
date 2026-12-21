---
title: Mobile & AR Development — Mijn project: Defuse AR
course: Mobile & AR Development
---
# Mobile & AR — Mijn project: Defuse AR (mondeling 4/1)

**Examen:** per team ~15 min, 1 minuut intro, dan vragen over Flutter, Firebase, Unity, Vuforia en de code van jullie project. **Iedereen moet alles kunnen uitleggen**, ook het deel dat Maarten maakte. Zet Unity en VS Code open met het project. Vergeet niet: **2 filmpjes uploaden uiterlijk 31/12 om 23:59**, anders geen examen.

## 1. Wat is Defuse AR? (intro van 1 minuut)
Een **coöperatief bomontmantelingsspel in AR** (team: Maarten Ceulemans en Tom Vandebroek).

- De **ontmantelaar** scant een **bomkaart** (image target). Er verschijnt een **3D-bom** met modules op alle kanten.
- De **expert** leest de handleiding (alleen, of live op een tweede toestel) en zegt wat te doen.
- Samen ontmantelen ze de bom voor de **timer** afloopt. Elke **strike** (fout) laat de timer **25% sneller** lopen.
- Technologie: **Flutter** (app, menu's, Firebase) + **Unity met Vuforia** (AR-bom), samen via **flutter_embed_unity**. **Firebase** doet login, database en leaderboard.

## 2. Architectuur
Eén app, twee werelden die berichten naar elkaar sturen:

| Onderdeel | Taak |
|---|---|
| **Flutter-app** (`defuse_ar/`) | Login, levels, lobby, handleiding, leaderboard, profiel, Firebase. Package `be.thomasmore.defuse_ar`. |
| **Unity-project** (`DefuseAR_Unity/`) | Unity 6 + Vuforia 11.4: de AR-bom, modules, timer, geluid, explosie. |
| **Bomkaarten** (`cards/`) | `level_1..6.jpg` voor Vuforia en een pdf om te printen (10 x 14 cm). |

- **Flutter naar Unity:** `sendToUnity('FlutterBridge', methode, json)`. Voorbeelden: `RequestReady`, `LoadBomb` (level, timer, strikes, modules), `SaveResult`, `RotateBomb`.
- **Unity naar Flutter:** `SendToFlutter.Send(json)`. Events: `ready`, `bombLoaded`, `tracking`, `timerStarted`, `moduleSolved`, `strike`, `finished`, `result`, `error`.
- **Veiligheid:** er gaan nooit tokens van Unity naar Flutter. Flutter geeft Unity een ID-token om het resultaat te schrijven.
- **Robuust opslaan:** mislukt de REST-write in Unity, dan probeert Flutter het nog 2 keer met een vers token en schrijft het anders zelf naar Firestore.

## 3. Flutter-kant
- **Stijl van de cursus:** `StatefulWidget`, `StreamBuilder`, geen extra state-library.
- **Mappen:** `models/` (data met `fromFirestore` en `toFirestore`), `repositories/` (alle Firestore-toegang), `services/` (`UnityBridge`, `RoomSync`, `ResultRecorder`, `AuthService`), `pages/` (schermen), `widgets/` (herbruikbare UI) en `theme/` (kleuren op één plek).
- **Pakketten:** `firebase_core`, `firebase_auth`, `cloud_firestore`, `flutter_embed_unity`, `qr_flutter` en `mobile_scanner` (QR-code van de kamer), `shared_preferences` (instellingen), `share_plus` (record delen), `image_picker` (profielfoto).
- **Spelregels op één plek:** `models/rules/` maakt zowel de bommen als de handleiding, dus de oplossing klopt altijd met de uitleg. `flutter test` test de regels, de repositories (nep-Firestore) en widgets.

## 4. Unity-kant
- **Vuforia Multiple Image Tracking** met 6 kaarten. **Build Scene** (`DefuseSceneBuilder`) maakt een bom voor elke `level_N`.
- **Scripts:** `BombBridge` (berichten en spelverloop), `BombRotator` (bom draaien), `PointerInput` (touch), `BombView`, `Modules/` met één klasse per module (basis `BombModule`), `FirestoreRest`, `BombExplosion`, `BombSounds`.
- **Tikken op een toets of draad:** elk heeft een **Collider** en wordt aangetikt via **Raycasting**.
- **Explosie:** een **Particle System** (vuurbal, vonken, rook, brokstukken). Geluiden worden in code gegenereerd.
- **Bom draaien en zoomen:** met een vinger slepen, draaiknoppen en knijpen.

### De modules
| Kant | Module | Wat moet je doen |
|---|---|---|
| Boven | **Draden** (3-6, 8 kleuren) | Knip de juiste draad |
| Voor | **Letters** (4 toetsen) | Druk de letters in de volgorde van de juiste kolom |
| Voor (luik) | **Schroeven** | Draai in de juiste volgorde los, daarna valt het luik eraf |
| Rechts | **Code** | Zoek de code op in de handleiding, pas de regels toe |
| Achter | **Knop** | Kort drukken of ingedrukt houden en loslaten op het juiste cijfer van de timer |
| Onder | **Wachtwoord** (5 wieltjes) | Draai tot er een woord uit de lijst staat |

## 5. Firebase
- **Authentication:** e-mail en wachtwoord.
- **Cloud Firestore** (database): collecties `levels`, `manual`, `users` (met `runs`), `scores`, `teamScores`, `dailyScores`, `weeklyScores` en `rooms` (met `messages`).
- **Score** = max(0, resterende seconden x 10 min strikes x 100). Enkel de **beste score** wordt bewaard.
- **Firebase Storage zit niet in het gratis Spark-plan**, daarom staat een profielfoto (verkleind tot 256 px) als base64 in `users/{uid}`.
- **Security rules** (`firestore.rules`) bepalen wie wat mag lezen en schrijven.
- In de repo staan **placeholders** voor de Firebase-sleutels, de echte staan niet in Git.

## 6. Spelvormen en extra's
- **Campagne** (6 levels met sterren), **Bom van de dag** (iedereen dezelfde bom, seed = datum), **Verras me** (willekeurig, 3 moeilijkheden) en **Oefenen** (900 s en 5 strikes).
- **Multiplayer:** kamercode van 6 tekens of QR-code, de expert ziet live timer, strikes en opgeloste modules, heeft de handleiding en kan chatten. Teams komen op het **teamleaderboard**.
- **Profiel:** XP en spelerslevels, avatars, statistieken met grafieken, badges, weekklassement, record delen.
- **Toegankelijkheid:** kleurenblindmodus, grotere tekst, minder animaties, licht/donker thema, **Nederlands/Engels** en een tabletlayout.

## 7. Examenvragen en antwoorden
- **Wat is Vuforia en hoe herkent het je kaart?** Een AR-bibliotheek. Je uploadt een afbeelding als **image target** in de Target Manager; Vuforia zoekt kenmerken in het camerabeeld en plaatst de 3D-bom op de kaart.
- **Waarom meerdere image targets?** Elk level heeft een eigen kaart (`level_1..6`), zodat Vuforia weet welke bom getoond moet worden.
- **Hoe praten Flutter en Unity met elkaar?** Met `flutter_embed_unity`: Flutter roept `sendToUnity` aan, Unity antwoordt met `SendToFlutter.Send`. Berichten zijn JSON.
- **Waarom schrijft Unity zelf naar Firestore?** Zo komt het resultaat meteen van de plek waar het gebeurt. Het gebruikt de REST API met een token dat Flutter meegeeft; lukt het niet, dan schrijft Flutter het zelf.
- **Hoe tik je op een draad in AR?** Elke draad heeft een Collider; een Raycast vanaf het scherm raakt het object en roept zijn module aan.
- **Wat is een StreamBuilder en waar gebruik je hem?** Hij tekent de UI opnieuw bij nieuwe data uit een stream, bv. de realtime kamer in Firestore die de expert live volgt.
- **Waarom aparte repositories?** Pagina's bouwen zelf geen Firestore-paden; verandert er iets, dan pas je enkel de repository aan.
- **Hoe werkt multiplayer?** De host schrijft de spelstatus naar `rooms/{code}`, de expert luistert mee via een stream en chat via `messages`.
- **Hoe werkt de bom van de dag?** `BombGenerator` werkt met een vaste **seed**. Seed = datum, dus iedereen krijgt dezelfde bom.
- **Hoe worden de bom en de handleiding altijd consistent?** Dezelfde regels in `models/rules/` maken beide.
- **Welke Firebase-diensten gebruik je en waarom geen Storage?** Auth en Firestore; Storage zit niet in het gratis plan.
- **Hoe voeg je een nieuw level toe?** Kaart maken (`make_cards.py`), uploaden naar Vuforia (breedte 0.1), database downloaden en in Unity importeren, **Build Scene** draaien, opnieuw exporteren via Flutter Embed en de levels seeden.
- **Wat is een Particle System?** Unity-onderdeel voor effecten met veel kleine deeltjes, hier voor de explosie.

## 8. Extra's voor de intro
- De ontmantelaar en de expert spelen **asymmetrisch**: alleen samen lukt het, wat veel uitleg en communicatie vraagt.
- **Zes levels** lopen op in moeilijkheid, van 240 s en 3 strikes (Oefenbom) tot 240 s en 1 strike (Eindbaas).
- Je andere workshops (Wenskaart, Dino Battle, Treasure Hunt met geolocatie) staan in je map `AR Dev`, goed om te vermelden als je algemene vragen krijgt.
