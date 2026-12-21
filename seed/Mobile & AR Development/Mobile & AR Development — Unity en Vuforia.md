---
title: Mobile & AR Development — Unity en Vuforia
course: Mobile & AR Development
---
# Mobile & AR — Unity, Vuforia en integratie met Flutter

## Wat is wat?
- **Unity**: game engine (3D/2D, mobiel). Je bouwt scènes met game objects en C#-scripts.
- **Vuforia Engine**: SDK voor Augmented Reality. Herkent afbeeldingen, objecten en ruimtes via de camera. Werkt op Android, iOS, ...
- **Augmented Reality (AR)**: digitale content (3D-modellen, geluid, animatie) over de echte wereld heen tonen.

## Unity-basis
- **Hierarchy**: lijst van alle objecten in de scène. 3D-objecten = **game objects**, 2D-objecten = **sprites**. Standaard: Main Camera en Directional Light (zon).
- **Scene panel**: objecten bekijken, verplaatsen, roteren, schalen. **Game panel**: preview van de output. **Inspector**: eigenschappen van het geselecteerde object. **Project panel**: alle bestanden (Assets). **Console**: fouten en warnings.
- **Scene** = zoals een level (in een app is er een scène per pagina).
- Scripts zijn C# `MonoBehaviour`: `Start()` loopt één keer bij het starten, `Update()` elk frame (game loop).
- Animatie zelf scripten kan simpel: object laten roteren of op en neer laten zweven (sinus/cosinus voor "bobbing").
- Vector3.Distance(a, b) geeft de afstand tussen twee objecten.

## Soorten AR-tracking
| Soort | Wat herkent Vuforia? | Voorbeeld uit de workshops |
|---|---|---|
| **Image target** | Een platte afbeelding. | Workshop 1: Dino Battle (meerdere afbeeldingen tegelijk = *multiple image tracking*), wenskaart in AR. |
| **Multi target** | Een doos (meerdere vlakken). | Doos cornflakes of hagelslag. |
| **Cylinder target** | Een cilindervormig object. | Soepblik, blikje (Sea World). |
| **Model target** | Een 3D-object op basis van zijn vorm. | Auto's, koffiezetapparaat, beeldje. |
| **Geolocation** | Niet echt ondersteund door Vuforia: je gebruikt GPS + kompas zelf. | Workshop 2: UFO/schatzoektocht met pijl. |

## Een image target maken (stappen)
1. Foto nemen van wat je wil herkennen.
2. In de **Vuforia Target Manager** een database maken (type *Device*), target toevoegen (type Image, breedte in meter), wachten tot status *Active* en de **kwaliteit** (sterren) bekijken. *Show Features* = gele punten tonen hoe goed de afbeelding herkend wordt.
3. Database downloaden als Unity package en importeren.
4. In Unity: **Image Target** toevoegen (From Database), 3D-model als **child** van de image target zetten.
5. License key van Vuforia invullen. Vuforia wordt via de course-repository (Git URL in Package Manager) geïnstalleerd, zo zit het zware `.tgz`-bestand niet in Git (zet het in `.gitignore`, commit `Packages/manifest.json` en `packages-lock.json`).

## Workshop 1: Dino Battle (multiple image tracking)
- 3D-modellen van **Sketchfab**, animaties (legacy animation volstaat) met een AnimationManager.
- Animatie start wanneer het target **tracked** wordt.
- Afstand tussen dino's checken met `Vector3.Distance`; alle gevechten in een **dictionary** bewaren zodat er maar één gevecht tegelijk is.
- Achtergrondgeluid (Audio Source, **Loop**), brul-geluid bij het gevecht, dino-sterkte bepaalt wie wint.

## Workshop 2: Geolocation (UFO / schatzoeken)
- **GPS + kompas**: resultaat acceptabel maar niet perfect.
- `PlayerLocation` (MonoBehaviour) leest de locatie. `NavigationService` toont info op een Canvas (Image + Text).
- **Haversine-formule**: berekent **afstand en richting** van speler naar doel (op een bol).
- Pijl wijst richting doel; UFO verschijnt als je dichtbij bent (<10 m), pijl verschijnt als je ver weg bent (>10 m).
- Uitbreidingen uit de opdracht: meerdere waypoints, koud/warm/heet, afstand met geluid, countdown, raadsel, gevarenzones.

## Workshop 3: 3D-targets
- **Cylinder target (Sea World)**: GLB-formaat (pakket `com.unity.cloud.gltfast`), animatie, beweging met sinus/cosinus, **colliders en raycasting**, **screen- vs world-coördinaten** (slepen van een object), particle system, achtergrondgeluid.
- **Raycasting** = een onzichtbare straal vanuit de camera/scherm om te weten welk object je aanraakt.
- **Model target**: object scannen met **Reality Scan** (gratis app, ~150 foto's rond het object, goed licht, witte achtergrond) → 3D-model → **Vuforia Model Target Generator** (up vector, juiste grootte, advanced view 360°, trainen duurt lang) → Unity-package exporteren → in Unity importeren, model toevoegen.
- Beperking: **1 model target tegelijk actief, maximum 5**.

## Deploy naar Android (instellingen)
Minimum API level Android 10 (API 29), **Scripting Backend: IL2CPP**, **Target architecture: alleen ARM64**, oriëntatie Portrait.

## Unity + Firebase
Unity praat met **Firestore via de REST API** (geen extra SDK nodig): project-ID en Web API key, `FirestoreScoreClient`-script op een `FirebaseManager` game object. Voorbeeld: score-document ophalen, schrijven en updaten. Open rules zijn enkel voor testen, nooit in echte apps.

## Integratie Unity/Vuforia in Flutter
- Plugin **`flutter_embed_unity`**: widget `EmbedUnity` toont de Unity-scène in Flutter.
- Berichten: Flutter → Unity met `sendToUnity(gameObject, methode, bericht)`, Unity → Flutter via `onMessageFromUnity`.
- Geteste combinatie: Flutter 3.44.0, Unity 6.3 LTS, Vuforia 11.4.4, Android SDK API 36. Niet zomaar andere versies gebruiken.

## Toetsing (ter info)
40% individueel (3 AR-opdrachten) en 60% team (onderzoek + realisatie Flutter-app met AR + mondelinge demo). AI is toegestaan, maar je moet de code begrijpen.
