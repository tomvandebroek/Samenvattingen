---
title: Mobile & AR Development — Flutter en Firebase
course: Mobile & AR Development
---
# Mobile & AR — Flutter en Firebase (mondeling 4/1)

**Examen:** per team ~15 min. Eerst 1 minuut intro. Daarna krijgt **elke student algemene vragen** over Flutter, Firebase, Unity en Vuforia + vragen over de code van jullie project. **Iedereen moet alles kunnen uitleggen**, ook het deel dat een ander maakte. Zet Unity en VS Code open met jullie project, en laptop aan de beamer. Filmpjes uploaden **uiterlijk 31/12 om 23:59**, anders mag je niet deelnemen.

## Wat is Flutter?
UI-toolkit van Google om apps te maken voor Android, iOS, web en desktop met **één codebase** (gratis en open source, taal = Dart). **Bijna alles is een widget.**

## Basiswidgets
- **MaterialApp**: root van de app, stelt Material Design in (thema, titel, `home`).
- **Scaffold**: basisstructuur van een pagina (AppBar, body, enz.). **AppBar**: balk bovenaan.
- **Container, Text, Image, ElevatedButton**: kleine bouwstenen.
- **Row** (horizontaal), **Column** (verticaal): lay-out. `Expanded`/`Flexible` vullen ruimte. **SafeArea** vermijdt notch/systeembalken. **ListView** = scrollbare lijst.
- Thema: `ColorScheme.fromSeed(seedColor: ...)` genereert een volledig kleurenpalet; gebruik `Theme.of(context).colorScheme` in plaats van vaste kleuren.
- `main()` is het startpunt, `runApp()` start de app.

## Stateless vs stateful
- **State** = informatie die kan veranderen terwijl de widget bestaat.
- **StatelessWidget**: onveranderlijk, enkel `build()`. **StatefulWidget**: heeft veranderlijke state, gebruikt `createState()` en een State-klasse.
- 4 stappen: klasse die StatefulWidget uitbreidt (`createState`) → State-klasse met properties → `build()` → **`setState()`** aanroepen om waarden te wijzigen, de UI wordt dan opnieuw getekend.
- `setState` is prima voor state van één scherm (isLoading, errorMessage). Een state-management-pakket is hier niet nodig.

## Architectuur van de Travel Notes-app
Mappen met elk één taak:
- **models**: beschrijven data (`Trip`, met `fromFirestore` en `toFirestore`).
- **pages**: UI + schermstate (AuthGate, Login, TripList, TripDetail).
- **repositories**: lezen en schrijven van data (`TripRepository`). Pagina's bouwen **zelf geen Firestore-paden**; verandert het pad, dan pas je enkel de repository aan.
- **services**: communicatie met Firebase-diensten (`AuthService`).
- **StreamBuilder**: bouwt de UI opnieuw telkens er nieuwe data uit een stream komt (bv. Firestore realtime). Toont laadcirkel (`waiting`), foutmelding (`hasError`) of lijst (`hasData`).

## Firebase
- **Authentication** (e-mail/wachtwoord): Firebase beheert wachtwoorden, jij slaat ze niet zelf op. `signInWithEmailAndPassword`, `createUserWithEmailAndPassword`, `signOut`, `authStateChanges()` (stream: wie is ingelogd?), `currentUser`.
- **AuthGate**: kijkt naar de auth-stream. Geen user → LoginPage. Wel user → de beveiligde pagina.
- **Cloud Firestore** = **NoSQL documentdatabase**. Vergelijking: tabel = *collection*, rij = *document*, kolom = *field*, primary key = *document id*, relatie = referentie/dubbele data/*subcollection*.
- Voordelen NoSQL: een trip wordt in één keer gelezen, lijsten (tags, checklist) kunnen in het document zitten, nieuwe velden zonder schema te wijzigen, realtime updates via `snapshots()`.
- Structuur: `users/{uid}/trips/{tripId}`. Het pad bevat de user-id, handig voor beveiligingsregels.
- **Security rules**: server-side toegangscontrole. Test mode is **niet veilig**. Een app draait op het toestel van de gebruiker, dus **vertrouw nooit op UI-code** om data te beschermen. Regel: `allow read, write: if request.auth != null && request.auth.uid == userId;` = elke gebruiker ziet enkel zijn eigen trips.
- Firebase koppelen aan Flutter: FlutterFire CLI (`flutterfire configure`), `Firebase.initializeApp()` vóór `runApp()`.

## Formulieren en validatie
- `TextField`: simpele invoer. `TextFormField`: invoer in een formulier met `validator`. `Form` met `GlobalKey<FormState>` en `validate()` om meerdere velden samen te valideren.
- Dubbele submits voorkomen met `isLoading` (knop uitschakelen), foutmeldingen tonen, `isLoading` resetten in `finally`.

## Material 3, responsive en toegankelijk
- Material 3 = huidig designsysteem van Google (kleuren, typografie, componenten, donker thema via `darkTheme` + `themeMode`). Gebruik `FilledButton`, `NavigationBar`, `NavigationRail`.
- **Responsive** = layout past zich aan aan de beschikbare ruimte (`LayoutBuilder`, `Expanded`, `Wrap`). **Adaptive** = andere controls per toestel (telefoon: `NavigationBar` onderaan, tablet: `NavigationRail` opzij).
- **Toegankelijkheid**: voldoende contrast, tikdoelen minstens 48×48, werkt met groot lettertype, duidelijke labels, tooltips op icoonknoppen, `Semantics` voor eigen knoppen, **kleur alleen is niet genoeg** (voeg icoon + tekst toe), testen met TalkBack/VoiceOver.

## Debuggen
- Lees eerst de foutmelding (welk bestand, welke lijn, welk soort fout).
- **Breakpoints** in VS Code + variabelen bekijken, `debugPrint()` voor logging.
- **Hot reload** = UI-wijziging in een widget. **Hot restart** = wijziging aan initialisatie, routes, Firebase-setup, thema's, imports. Volledig opnieuw runnen als alles vastzit.
- Lijst toont niets? Check: ingelogd? Zitten er documenten onder `users/{uid}/trips`? Rules? `hasError`?

## Tips voor het examen
- Zeg altijd **waarom** (bv. waarom een repository, waarom rules, waarom Stream).
- Zorg dat je de code van jullie eigen project kan tonen (welke widgets, waar de Firebase-aanroepen staan, hoe de Unity-scene in Flutter zit).
