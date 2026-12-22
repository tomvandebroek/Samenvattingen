---
title: Software Modeling and Design — Sequence, GRASP en DDD (aanvulling C3 en C4)
course: Software Modeling and Design
---
# Sequence diagram, GRASP, DDD en Law of Demeter

Dit vult je oude samenvattingen "Theorie" en "Praktijk" aan met wat daar nog ontbrak uit de slides van **C3 (sequence diagram)** en **C4 (GRASP en DDD)**. Alles staat in eenvoudige taal, met een voorbeeld erbij. Dit komt op het examen als theorievraag (deel 1) én als tekenopdracht in Visual Paradigm (deel 2).

## Sequence diagram: de basis (C3)
- **White box**: een sequence diagram toont hoe objecten binnen het systeem samenwerken om één scenario van een use case uit te voeren. Een use case beschrijving is "black box" (enkel actor en systeem), een sequence diagram is "white box" (ook wat er binnenin gebeurt).
- **Deelnemers**: een **actor** (iets buiten het systeem) of een **object**. Een object schrijf je als `objectnaam : Klassenaam`, bijvoorbeeld `c : Catalog`.
- **Lifeline**: de stippellijn onder elke deelnemer. De **tijd loopt van boven naar onder**. Een bericht dat lager staat, gebeurt later.
- **Bericht (message)**: een pijl tussen twee lifelines met de naam van de methode. Later wordt elk bericht een **operatie op de klasse die het ontvangt**.
- **Activation box**: een smal balkje op de lifeline. Zolang het balkje er staat, is dat object bezig met een opdracht.

## Soorten berichten
| Soort | Hoe teken je het | Wat betekent het |
|---|---|---|
| Synchroon | Volle lijn met **gevulde** pijlpunt | De zender **wacht** tot de ontvanger klaar is. |
| Asynchroon | Volle lijn met **open** pijlpunt | De zender wacht **niet**. Er komt niets terug. |
| Return (antwoord) | Stippellijn met open pijl | Het resultaat van een synchrone oproep. **Optioneel.** |

- **Let op**: teken een return enkel als je het resultaat **nog nodig hebt**, bijvoorbeeld als parameter in een volgend bericht. Mooiste notatie: in de oproep zelf, `balance = getBalance()`.
- **Naamgeving van berichten**: noem ze als een **bevel aan de ontvanger** (imperatief), zoals `addProduct()` of `searchBook()`. De zender is de baas, de ontvanger moet gehoorzamen. De use case beschrijving gebruikt de **buitenkant** ("de actor scant een item"), het sequence diagram de **binnenkant**.

## Frames: voorwaarden en herhaling
Een **guard** is de voorwaarde tussen vierkante haakjes, bijvoorbeeld `[boek beschikbaar]`.
| Frame | Betekenis |
|---|---|
| `opt` | **Optioneel**: de berichten erin gebeuren enkel als de guard waar is. |
| `alt` | **Alternatieven**: meerdere mogelijkheden, elk met een eigen guard. Maximaal één wordt uitgevoerd. |
| `loop` | **Herhaling**: de berichten kunnen meermaals na elkaar gebeuren. Voorbeelden: `loop [4]`, `loop [* iF in incomingFlights]`. |
| `break` | Als de guard waar is, wordt het frame uitgevoerd en **stopt de rest** van de omliggende flow. |
| `par` | **Parallel**: dingen die tegelijk gebeuren. |
| `ref` | **Verwijzing** naar een ander sequence diagram. |

## Creatie, recursie en verwijderen
- **Creatie**: de pijl gaat naar het **rechthoekje van het object zelf**, niet naar de lifeline. Het object bestaat pas vanaf dat moment, dus het staat lager getekend.
- **Recursie (zelf-aanroep)**: een object roept een eigen methode op. De pijl vertrekt en eindigt op dezelfde lifeline.
- **Verwijderen**: een grote dikke **kruis (X)** onderaan de lifeline.

## Wat levert een sequence diagram op?
1. Een **verfijning van de use case**.
2. Je ontdekt **extra objecten en operaties**.
3. Je ziet welke klassen elkaar moeten **kennen** (associaties in het class diagram).

## GRASP: 6 patronen voor verantwoordelijkheden (C4)
GRASP staat voor **General Responsibility Assignment Software Patterns**. Het zijn 9 regels om te beslissen **welk object welke taak krijgt**. In de cursus zie je er **6**. Een slechte verdeling geeft software die broos is en moeilijk te onderhouden.
- **Creator**: wie maakt een nieuw object aan? Klasse **B** maakt object **A** aan als B de A's **bevat**, **verzamelt (registreert)**, **bundelt (aggregeert)**, **nauw gebruikt**, of **de gegevens heeft** om A te maken.
- **Expert** (Information Expert): geef de taak aan de klasse die **de nodige informatie heeft**. Wie een totaalprijs wil berekenen, heeft de lijnen nodig, dus de klasse die de lijnen kent.
- **Low coupling**: zorg dat klassen **van zo weinig mogelijk andere klassen afhangen**. Hoge koppeling betekent: moeilijker te hergebruiken, moeilijker te begrijpen en makkelijk stuk als een andere klasse wijzigt.
- **High cohesion**: een klasse doet **dingen die bij elkaar horen**. Lage cohesie betekent een klasse die veel ongelijksoortige dingen doet, en dat is moeilijk te begrijpen en te onderhouden.
- **Controller**: wie handelt een **systeem-gebeurtenis** (een klik in de UI) af? Een **controllerklasse**. De UI mag **nooit zelf logica doen**, ze geeft alles door aan de controller en die delegeert naar de domeinklassen.
- **Polymorphism**: gedrag dat **per type verschilt**, geef je aan **de types zelf** via een superklasse of interface (liever coderen naar een interface).

### Bloated controller (opgeblazen controller)
- **Tekens**: één controller ontvangt alle gebeurtenissen, doet zelf het werk in plaats van te delegeren, en heeft veel attributen met domeininformatie.
- **Oplossing**: **extra controllers** toevoegen en laten **delegeren** naar de domeinklassen.

```java
// Fout: de controller beslist zelf alles
if (vendingmachine.isEmpty()) message = "Leeg";
else if (!vendingmachine.isSufficient(input)) message = "Te weinig geld";
else { machine.decreaseAmount(); change = vendingmachine.change(input); }

// Juist: de controller delegeert
vendingmachine.getMessage(input);
```

### Creator: fout en juist
```java
// Juist (Creator): Bike heeft de gegevens, dus Bike maakt Wheel en Frame zelf aan
public Bike(int wheelWidth, int frameLength) {
    this.wheel = new Wheel(wheelWidth);
    this.frame = new Frame(frameLength);
}
// Fout: Wheel en Frame worden buiten Bike gemaakt en meegegeven
public Bike(Wheel wheel, Frame frame) { ... }
```
- **Examen**: je krijgt een stukje code of een sequence diagram en moet zeggen **welk patroon** er geschonden of correct toegepast wordt. Noem altijd het patroon, het probleem en de oplossing.

## Navigability: wie moet wie kennen?
- Een bericht in een sequence diagram volgt een **navigeerbare associatie** in het class diagram.
- Als A een bericht naar B stuurt, moet A B kunnen **bereiken**. Dat kan via: een **associatie A → B**, een **parameter**, of een **object dat A zelf heeft aangemaakt**.
- **Tip**: controleer elk bericht in je sequence diagram met de vraag "hoe kent de zender de ontvanger?". Lukt dat niet, pas dan het class diagram of het ontwerp aan.
- Vroege modellen hebben veel **bidirectionele** associaties. Maak ze **gericht (navigeerbaar)**: dat verlaagt de onderlinge afhankelijkheid en vereenvoudigt de code.

## Rijk domeinmodel
- **Anemisch domeinmodel**: klassen zijn enkel "gegevenszakken" met getters. Eén klasse (bijvoorbeeld de controller) doet al het werk. Dat gaat tegen **Expert** in.
- **Rijk domeinmodel**: objecten hebben **gedrag**: ze verbergen hun inhoud en bieden **bedrijfsoperaties** aan.
- **Voorbeeld**: een `Reservation` met alleen `getReservationDate()` en `getReserver()` is anemisch. Met `getReservationLine()` (datum en naam van de reserveerder) is het rijk.

## Domain-Driven Design (DDD)
DDD (Eric Evans) bouwt software rond een **rijk domeinmodel** dat de bedrijfsprocessen, begrippen en regels van het vakgebied weergeeft. Vooral nuttig bij **complexe bedrijfslogica**.
- **Ubiquitous language**: één gemeenschappelijke taal voor domeinexperts én ontwikkelaars, zodat iedereen dezelfde woorden gebruikt.
- **Entities, Value Objects en Services**: objecten krijgen elk hun eigen soort verantwoordelijkheid.
- **Aggregates en aggregate roots**: groepen van objecten die samen worden behandeld, zodat bedrijfsregels altijd kloppen.

### Aggregate
- Een **aggregate** is een **cluster van objecten** dat je behandelt als **één geheel** als je gegevens wijzigt.
- Elke aggregate heeft een **boundary** (grens) en een **root** (wortel).
- De **root** is de **enige** entiteit waar objecten **buiten** de aggregate naar mogen verwijzen.
- **Sleutelvraag**: welke objecten moeten **altijd samen consistent** zijn? Trek daar de grens omheen.
- **Voorbeeld bibliotheek**: aggregate **Book** (root) bevat zijn **Reservations** en beschermt de regel "een lid reserveert hetzelfde boek maar één keer". **BookCopy** beschermt "een exemplaar zit in hooguit één actieve uitlening". **Member** beschermt "maximaal 10 boeken tegelijk". **Library** is zelf geen aggregate maar het **toegangspunt** dat de roots bijhoudt.
- **In het class diagram**: **binnen** een grens gebruik je **compositie (◆)** van de root naar de delen. Een associatie **over een grens** wijst altijd naar een **root**.

### Voorbeeld: een boek reserveren
```java
// Library (controller): geeft enkel door
public void reserveBook(Book book, Member member) { book.reserve(member); }

// Book (aggregate root): de bedrijfsregel zit hier
public void reserve(Member member) {
    for (Reservation r : reservations)
        if (r.isFor(member)) throw new AlreadyReservedException();
    reservations.add(new Reservation(member));
}
```
- **Rijk domeinmodel**: Book beschermt zelf zijn regel.
- **Geen bloated controller**: Library stuurt enkel door, er staan geen if-regels over bedrijfsregels.
- **GRASP geldt nog altijd**: Book bevat de reserveringen, dus Book maakt ze aan (Creator) en controleert ze (Expert).

## Law of Demeter (LoD)
- Ook "**Principle of Least Knowledge**": een object praat enkel met **objecten die het rechtstreeks kent**, niet met de binnenkant van andere objecten. **"Praat met je vrienden, niet met vreemden."**
- **Doel**: lage koppeling, betere inkapseling, makkelijker onderhoud.
- **Train wreck**: een lange rij getters achter elkaar. Dat is fout.
```java
// Fout (train wreck)
copy.getBook().getReservations()[i].getReserver().getName();

// Juist: elke klasse vraagt het aan zijn directe buur
// Library: return copy.getReservations();
// BookCopy: return book.getReservations();
// Book: for (Reservation r : reservations) lines.add(r.getReservationLine());
```

## GRASP, DDD en LoD naast elkaar
| | GRASP | DDD | Law of Demeter |
|---|---|---|---|
| Waarover? | Verantwoordelijkheden verdelen | Het vakgebied modelleren en beschermen | Afhankelijkheden beperken |
| Sleutelvraag | Wie moet wat doen? | Hoe stel en bescherm je bedrijfsconcepten en regels voor? | Wie mag met wie praten? |
| Kernbegrippen | Creator, Expert, Low coupling, High cohesion, Controller, Polymorphism | Rijk domeinmodel, Entities, Value Objects, Aggregates, Roots | Least Knowledge, geen lange getter-kettingen |
| Doel | Goed verdeelde taken | Een model dat de complexiteit van het bedrijf weergeeft | Betere inkapseling en lagere koppeling |

## Test jezelf
- **Wanneer teken je een return message?**: Alleen als je het resultaat nog nodig hebt, bijvoorbeeld als parameter in een volgend bericht.
- **Wat is het verschil tussen een synchroon en een asynchroon bericht?**: Bij synchroon wacht de zender (gevulde pijlpunt), bij asynchroon wacht hij niet (open pijlpunt).
- **Hoe toon je dat een object pas later aangemaakt wordt?**: De pijl gaat naar het rechthoekje van het object en dat staat lager.
- **Wat is een bloated controller en wat doe je eraan?**: Één controller die alles zelf doet. Voeg extra controllers toe en laat delegeren naar domeinklassen.
- **Wat is een aggregate root?**: De enige entiteit in een aggregate waar de buitenwereld naar mag verwijzen.
- **Wat is een train wreck?**: Een lange ketting van getters die de Law of Demeter schendt.
