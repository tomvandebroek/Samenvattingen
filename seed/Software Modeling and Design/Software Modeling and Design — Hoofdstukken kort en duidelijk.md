---
title: Software Modeling and Design — Hoofdstukken kort en duidelijk (A3 tot C5)
course: Software Modeling and Design
---
# SMD — Hoofdstukken kort en duidelijk (A3 tot C5)

**Examen:** dit zijn de slides van de hoofdstukken die in je andere samenvattingen het kortst aan bod komen, in gewone taal uitgelegd. Deel 1 van het examen (gesloten boek) vraagt dit soort kennis: kiezen, herkennen, uitleggen en code lezen. Gebruik dit samen met THEORIE.

## 1. Prototyping (A3)
- **Prototype:** een snel gemaakt, goedkoop en onvolledig ontwerp om een idee te tonen. **Doel:** vroeg feedback krijgen, zoals een maquette bij een gebouw.
- **Voordelen:** vroeg feedback, minder grote en dure wijzigingen achteraf en meer **iteraties** (verbetercycli), wat het risico verkleint.

| Type | Wat is het? | Voordelen | Nadelen |
|---|---|---|---|
| **Lo-Fi** | Schets op papier: enkel de structuur en lay-out, geen kleur of lettertype | Snel, goedkoop, iedereen kan het, handig om samen te bespreken | Niet interactief, moeilijk aan te passen, geen code |
| **Me-Fi** | Op de computer gemaakt, meer uitgewerkt | Interactief, bruikbaar voor tests en marketing | Meer tijd, kennis van programmeren nodig, kan afleiden |
| **Hi-Fi** | Lijkt op het eindproduct en is interactief | Echte indruk, goed voor tests, code kan gegenereerd worden | Duur en traag, **kan misleiden**: gebruikers denken dat het systeem al werkt |

- **Me-Fi heeft drie aanpakken:** **vertical** (weinig functies, maar diep uitgewerkt), **horizontal** (de hele interface, maar zonder werking) en **scenario's** (weinig functies én weinig diepte).
- **Storyboard:** beelden van de interface op de belangrijkste momenten, vaak met een geschreven scenario. Komt uit de filmwereld.
- **Wizard of Oz:** een mens speelt het systeem en reageert geloofwaardig op de gebruiker.
- **Een goed prototype is:** snel gemaakt, doelgericht, net genoeg detail en testbaar door gebruikers.
- **Tip:** vroeg in het proces, snel feedback en weinig budget, dan **Lo-Fi**. Bijna klaar voor oplevering, dan **Hi-Fi**.

## 2. Website of web application (A4)
| | **Website** | **Web application** |
|---|---|---|
| Focus | **Inhoud**: bladeren, zoeken, ontdekken | **Taken** afwerken, snel en makkelijk |
| Stijl | Veel tekst, beeld, kleur en animatie | Weinig tekst, functioneel gebruik van beeld |
| Analyse | Welke info is nodig? Wat is belangrijkst? Hoofd- en subonderwerpen? Dit geeft de **navigatie** | Welke taken doet de gebruiker? Welke zijn onderdeel van andere? Welke volgen elkaar op en welke zijn vaak of zelden? |
| Bezochte links | Andere kleur voor bezochte links | Niet belangrijk |
| Zoeken | Ontworpen met zoeken in gedachten | Zelden, enkel in de help |
| Paginatitel | Elke pagina een unieke titel | Vaak dezelfde titel |
| Hyperlinks | Springen van pagina naar pagina | Gericht op taken, soms een vaste volgorde |
| Browserknoppen (terug, vernieuwen) | Ja | Kunnen onverwachte resultaten geven, bied een alternatief |
| Homepage | Meestal eerste pagina met de inhoudsgebieden | Mag weggelaten worden of een overzicht, hulp of live data tonen |
| Help | FAQ, sitemap, uitleg voor eerste bezoekers | Online hulp, hulp per context, berichten, "over" |

- **Voorbeelden uit de les:** Visit Flanders is een website. Clockify is een web application.

## 3. MoSCoW (A5)
Een methode om **eisen** een prioriteit te geven. De "o" in de naam betekent niets, ze maakt het enkel makkelijker te onthouden.

| Letter | Betekenis | Uitleg |
|---|---|---|
| **M** | Must have | Essentieel. Zonder deze eis mislukt het project. |
| **S** | Should have | Zeer gewenst, belangrijk maar niet levensnoodzakelijk (of een gelijkwaardige oplossing). |
| **C** | Could have | Leuk om te hebben (nice-to-have), enkel als de belangrijkere eisen niet in gevaar komen. |
| **W** | Won't have (this time) | Nu niet, misschien in een latere versie. |

## 4. Niet-functionele eisen en ISO 25010 (A6)
- **Functionele eis:** wat moet het systeem **doen**? **Niet-functionele eis (NFR):** onder welke voorwaarden en met welke kwaliteit het dat doet (prijs, snelheid, beveiliging, compatibiliteit, installatie, ...).
- **ISO 25010** is een internationale norm met **31 "-iliteiten" in 8 groepen**:

| Groep | Gaat over | Onderdelen | Voorbeeldeis |
|---|---|---|---|
| **Functional suitability** | Voldoet het aan wat de klant wil? | Completeness, correctness, appropriateness | "Berekent de blootstelling met een nauwkeurigheid van ±0,1 µSv/h." |
| **Performance efficiency** | Hoe snel en met hoeveel middelen? | Speed (reactietijd), resource utilization (CPU, geheugen), capacity (gelijktijdige gebruikers) | "Verwerkt minstens 5000 gelijktijdige stemmen per minuut, gemiddeld onder 500 ms." |
| **Compatibility** | Werkt het samen met andere systemen? | Co-existence, interoperability | "Werkt op Chrome, Edge en Firefox." of "Draait op MySQL." |
| **Usability** | Hoe makkelijk te gebruiken? | Recognizability, learnability, operability, user error protection, aesthetics, **accessibility** | "Volledig bruikbaar voor blinden via screenreaders (WCAG 2.1 AA)." |
| **Reliability** | Blijft het werken? | Maturity, availability, fault tolerance, recoverability | "Beschikbaarheid van 99,99% tijdens kantooruren." |
| **Security** | Hoe goed beschermd? | Confidentiality, integrity, non-repudiation, accountability, authenticity | "Role-based access control, minimale rechten." |
| **Maintainability** | Hoe makkelijk te onderhouden? | Modularity, reusability, analysability, modifiability, testability | "Alle wijzigingen via versiebeheer en gekoppeld aan een change request." |
| **Portability** | Hoe makkelijk te verhuizen? | Adaptability, installability, replaceability | "Draait op Windows, Linux en macOS zonder codewijziging (bv. Docker)." |

- **Let op:** ISO 25010 is geen afvinklijst. Een analist kiest de **belangrijkste** NFR's voor dit project. Een hartmonitor heeft betrouwbaarheid nodig, een betaalsysteem beveiliging, een app voor ouderen bruikbaarheid.
- **Tip:** sommige eisen **botsen** (bv. snelheid en beveiliging), dus je moet afwegen. NFR's schrijf je in overleg met de klant.
- **Idee:** een goede NFR is **meetbaar**, met een getal of een norm.

## 5. Weighted Decision Matrix (A7)
Een techniek (van Stuart Pugh, ook Pugh-matrix genoemd) om **objectief** te kiezen tussen gelijkaardige oplossingen. De factoren krijgen een **gewicht**, zodat hun belang ten opzichte van elkaar duidelijk is.

**De 7 stappen:**
1. Schrijf de **beslissing** op.
2. Bepaal de **factoren**.
3. Geef elke factor een **gewicht**.
4. Lijst de **opties** op.
5. **Score** elke optie per factor en **verantwoord** je score.
6. Bereken de **totaalscore** (score x gewicht, optellen).
7. Formuleer een **conclusie**.

**Voorbeeld (zelf bedacht):** welke tool kiezen we voor UML?

| Factor | Gewicht | Tool A (score) | Tool B (score) |
|---|---|---|---|
| Prijs | 5 | 4 (gratis) = 20 | 2 (betaald) = 10 |
| Gebruiksgemak | 4 | 3 = 12 | 5 = 20 |
| Functies | 3 | 5 = 15 | 4 = 12 |
| **Totaal** | | **47** | **42** |

- **Conclusie:** tool A wint door de prijs. Zeg altijd **waarom** (de gewichten).

## 6. Special topics (B3)
Vier terugkerende problemen bij datamodellering. Je moet ze **herkennen**, **benoemen en uitleggen** en **juist toepassen**.

| Special topic | Herken je aan | Oplossing |
|---|---|---|
| **Tijdsdimensie** | Een waarde verandert in de tijd (prijs) en je moet de oude waarde kennen | Enkel de huidige waarde: attribuut in de entiteit. Ook de historiek: aparte (karakteristieke) entiteit met datum |
| **Default en uitzondering** | Meestal gelijk, soms anders (leverdatum) | **Optie 1:** enkel de default (uitzonderingen zijn heel zeldzaam). **Optie 2:** enkel de uitzondering, elke record heeft zijn eigen waarde. **Optie 3:** beide (de uitzondering geldt als ze is ingevuld, anders de default) |
| **Recursie** | Een entiteit hangt samen met zichzelf | **1-op-veel** naar zichzelf = **boomstructuur** (afdeling en onderafdeling). **Veel-op-veel** naar zichzelf = **netwerkstructuur** (cursus die een andere cursus vereist), via een associatie-entiteit met 2 FK's naar dezelfde entiteit |
| **Fixed coding** | Meerdere gelijkaardige attributen die vast lijken maar kunnen veranderen (projectleider, kwaliteitsmanager, ontwikkelaar; startdatum, einddatum; ook weekdagen) | Een associatie- en karakteristieke entiteit, zodat je ze flexibel kan uitbreiden |

- **Voorbeeld bij de prijs:** de klant moet de prijs betalen van **het moment van bestellen**. Daarom bewaar je de prijs in een aparte entiteit met een datum of in de orderlijn.
- **Voorbeeld bij recursie:** een workshop mag pas gevolgd worden na een andere workshop, dus een veel-op-veel relatie op Workshop zelf.

## 7. Supertype en subtype (B4)
- **Het idee:** Customer en Representative hebben allebei naam en adres. In objectgericht modelleren kan je een algemene klasse **Person** maken. Elke Representative "is een" Person en elke Customer "is een" Person.
- **Twee aanpakken in een datamodel:**
  - **Op subtype modelleren:** voor elk subtype een eigen entiteit met de gemeenschappelijke attributen en zijn eigen attributen.
  - **Op supertype modelleren:** één entiteit met alle gemeenschappelijke attributen, plus **alle** specifieke attributen (NA) en een extra attribuut **type** (de **discriminator**). De waarde van dit attribuut mag niet zomaar aangepast worden.

| | **Subtype** | **Supertype** |
|---|---|---|
| Voordelen | Bedrijfsregels worden afgedwongen, geen lege velden | Flexibeler en stabieler model, eenvoudiger (minder entiteiten en relaties) |
| Nadelen | Minder flexibel, alles over het supertype zoeken vraagt meerdere entiteiten | Regels niet afgedwongen, lege velden |

- **Voorwaarden om subtypes te gebruiken:** ze zijn **disjunct** (een representative kan niet ook een customer zijn) en **exhaustief** (er bestaan geen andere rollen).
- **Kiezen:**
  - Grote verschillen in attributen of relaties, dan **subtype**.
  - Rollen veranderen in de tijd (klant wordt agent), dan **supertype**.
  - Bedrijfsregels afdwingen is belangrijker, dan **subtype**. Een stabiele en flexibele databank is belangrijker, dan **supertype**.

## 8. Objectgericht modelleren en UML (C1)
- **Waarom objectgericht?** Het systeem wordt opgedeeld in objecten die op de werkelijkheid lijken (Mixer, Pan, Oven). Elk object heeft zijn eigen data en gedrag. Groot voordeel: **hergebruik**, bijvoorbeeld dezelfde Oven voor muffins in plaats van cake.
- **De 4 principes:**
  - **Encapsulation (inkapseling):** data en bewerkingen horen samen in één klasse en de interne toestand wordt beschermd. Een BankAccount wijzig je enkel met `withdraw` en `deposit`, nooit rechtstreeks.
  - **Abstraction:** toon enkel het essentiële. Je drukt op een knop van een koffiemachine zonder te weten hoe hij werkt.
  - **Inheritance:** gemeenschappelijke eigenschappen in een ouderklasse (Vehicle), kindklassen (Car, Bike) erven ze. Doel: code hergebruiken.
  - **Polymorphism:** dezelfde methodenaam, maar elke klasse voert hem op zijn eigen manier uit (`Dog.makeSound()` is "Woof", `Cat.makeSound()` is "Meow").
- **UML** is een familie van grafische notaties (geen programmeertaal) voor objectgerichte systemen. Laatste versie 2.5.1 (2017).
- **De belangrijkste diagrammen:** **use case** (wie doet wat met het systeem), **class** (statische structuur), **sequence** (berichten in de tijd). Andere: communication, activity, state machine (levensloop van één object), component en deployment.
- **Nadeel van UML:** te veel modelleren ("over-modeling") kost tijd die je niet in de ontwikkeling steekt.

## 9. Class diagram (C2)
- **Klasse of object?** Een klasse is een **blauwdruk**. Een object is een echt exemplaar met waarden (`customer1 = new Customer("Alice")`).
- **Datamodel is niet hetzelfde als class diagram:** het datamodel toont data en 1-op-veel relaties in een databank (ER-diagram). Het class diagram toont softwareklassen met attributen, methodes en associaties, overerving, compositie en aggregatie.
- **Association:** doorlopende lijn met de naam in het midden. Tussen twee klassen kunnen **meerdere** associaties bestaan.
- **Role:** de rol die een object speelt in een association (een Person is founder, employee en student). Laat je ze weg, dan is de rol gelijk aan de klassenaam (`companyList` bij `*`, `company` bij 1).
- **Directed association:** een pijl toont de navigatie in één richting. In een conceptueel model laat je dit vaak weg.
- **Recursive association:** een klasse met zichzelf. Naam en rollen zijn dan essentieel.
- **Multipliciteit:** `5` precies vijf, `*` nul of meer, `1..*` een of meer, `2..5` twee tot vijf.
- **Association class:** attributen of operaties voor de **relatie** zelf (Enrollment met enrollmentDate en grade, per Person en Course). Bij de implementatie wordt ze bijna altijd een **gewone klasse**.

| | **Compositie** | **Aggregatie** |
|---|---|---|
| Ruit | **Gevuld** | **Hol** |
| Band | Sterk | Zwak |
| Levensduur | Het deel verdwijnt met het geheel | Het deel kan blijven bestaan |
| Voorbeeld | Huis en kamer | Team en speler |

- **Let op:** een **veel-op-veel compositie bestaat niet**, want een deel kan niet aan meerdere eigenaars toebehoren. Aggregatie is vaag en vaak hetzelfde als een gewone association.
- **Generalisatie:** de holle driehoek wijst naar de **superklasse**. De kindklasse erft attributen en operaties.
- **Abstracte klasse:** kan **niet** aangemaakt worden, kan geïmplementeerde én abstracte methodes hebben. Zodra één methode abstract is, is de klasse abstract. De naam staat in *cursief*.
- **Interface:** een contract met enkel methodehandtekeningen (geen attributen, behalve constanten, en geen implementatie). Het vak heet `<<interface>>`. De implementerende klasse is verbonden met een **gestippelde lijn en holle driehoek**.

| | **Abstracte klasse** | **Interface** |
|---|---|---|
| Gebruik | Code en structuur delen tussen verwante klassen | Een gemeenschappelijk contract voor niet-verwante klassen |
| Aanmaken | Niet toegelaten | Niet toegelaten |
| Methodes met code | Ja | Nee |
| Attributen | Ja | Nee (enkel constanten) |
| Erven | Eén klasse | Meerdere interfaces |

- **Enumeration:** een vaste, vooraf bepaalde lijst waarden (bv. Gender: male, female, other). Het is een attribuuttype en is **niet** verbonden met andere klassen.

## 10. Van class diagram naar Java (C5)
- **Klasse:** `public class Student { private String number; ... }` met private attributen en getters en setters. Andere toegangsniveaus: standaard (zonder woord) en `protected`.
- **Attribuut met multipliciteit `*`:** een collectie, bv. `private ArrayList<String> addresses;`.
- **Enumeration:** `public enum Gender { male, female, other }` en in de klasse `private Gender gender;`.
- **Afgeleid attribuut** (berekend, met `/`): geen veld, maar een **methode**, bv. `getFullName()` uit firstName en lastName.
- **Static:** `private static double interestRate;` en `public static void newInterestRate(...)`. Een klassenattribuut is voor alle objecten hetzelfde.
- **Directed association (Student naar Date):** `private Date birthday;` in Student. Student kent Date, niet omgekeerd. Vanuit Student kan je Date-methodes aanroepen via `birthday`.
- **Bidirectional association (Car en Person):** `Car` heeft `ArrayList<Person> passengers` en `Person` heeft `Car car`.
- **Dependency** (los): een methode van klasse A heeft een object van klasse B nodig (via een parameter of door het zelf aan te maken), zoals `Date today = new Date(4, 12, 2025);` in een methode van Invoice.
- **Overerving:** `public class Cat extends Pet`.
- **Polymorfisme en dynamic binding:** overschrijf je een methode (zelfde naam en argumenten), dan wordt de versie van het **dynamische type** gebruikt, niet van het statische type. `Pet animal = new Cat(...)`: statisch type Pet, dynamisch type Cat.
- **Let op:** dynamic binding werkt **enkel bij overriding**. `animal.spin()` werkt niet als `spin()` enkel in Cat bestaat, want het statische type Pet heeft die methode niet.
- **Abstracte klasse:** `public abstract class Pet { public abstract void makeNoise(); }`. Zo hebben de kinderen een methode om te overschrijven (zonder methode in de ouder is er geen dynamic binding). Een klasse met een abstracte methode is zelf abstract en kan niet aangemaakt worden.
- **Interface:** `public interface Shape { void draw(Graphics g); }` en `class Rectangle implements Shape`. Zo werk je met `Shape figure = new Rectangle();`.

## 11. Mini-quiz om jezelf te testen
- Welke prototype past bij vroeg, snel en goedkoop? **Lo-Fi.**
- Wat betekent de M in MoSCoW? **Must have.**
- Noem de 8 groepen van ISO 25010. **Functional suitability, performance efficiency, compatibility, usability, reliability, security, maintainability, portability.**
- Wat is een discriminator? **Het type-attribuut van een supertype.**
- Welke ruit hoort bij compositie? **De gevulde.**
- Welke methode wordt aangeroepen bij `Pet animal = new Cat();` `animal.makeNoise();`? **Die van Cat (dynamische type).**
- Wat doe je met een association class bij de implementatie? **Gewone klasse.**
