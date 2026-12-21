---
title: Software Modeling and Design — Examenaanpak en tools (lees dit eerst)
course: Software Modeling and Design
---
# SMD — Examenaanpak, checklists en tools (5/1)

**Examen:** je hebt 3 uur. **Deel 1** (40 punten, gesloten boek) en **deel 2** (60 punten, diagrammen maken in StarUML en Visual Paradigm). Dit blok vertelt je **wat je doet, in welke volgorde** en waar mensen punten verliezen. De uitleg van de begrippen staat in THEORIE. De technieken staan in PRAKTIJK en de oefencases in de twee andere bestanden.

## 1. Plan voor 3 uur
1. **Eerste 5 minuten:** lees alle vragen vlug door en zie wat veel punten waard is.
2. **Deel 1 (ongeveer 1 uur):** doe eerst de meerkeuzevragen. Daarna de open vragen. Laat niets leeg: een half antwoord geeft ook punten.
3. **Deel 2 (ongeveer 2 uur):** begin met het diagram waar je het zekerst van bent. Het ERD is meestal het meeste werk, dus geef het genoeg tijd.
4. **Laatste 10 minuten:** loop de checklists hieronder af en **upload** je bestanden. Een diagram dat niet geüpload is, geeft 0 punten.

- **Tip:** een leesbaar diagram met kleine foutjes geeft veel meer punten dan een perfect diagram dat je niet afkrijgt.
- **Let op:** upload als **png of jpg** en controleer of de tekst leesbaar is.
- **Fraude:** geen cursusmateriaal, geen internet, geen apps of AI. Sluit alles af vóór je begint en zorg dat er in StarUML of Visual Paradigm geen oude oefeningen openspringen. Dat geldt ook tussen deel 1 en deel 2.

## 2. De tools
### StarUML (voor het ERD)
Je tekent een ERD in StarUML met een **Class Diagram**. Zo stel je het in:
1. Kies **Model, Add Diagram, Class Diagram**.
2. Zet **suppress operations aan** en **show visibility uit** (in het Editors-paneel). Selecteer alle entiteiten en relaties met Ctrl+A en pas het dan aan.
3. Zet de grid uit (**Show Grid** uitvinken).
4. Elke entiteit is een **klasse**: naam bovenaan, attributen eronder. Elke relatie is een **association** met multipliciteit en een beschrijving.

- **Waarom:** zo ziet het ERD er net uit zoals op het examen verwacht wordt en zijn de lijnen duidelijk.
- **Let op:** versie 5 van StarUML is betaald. De cursus gebruikt versie 4.

### Visual Paradigm (voor use case, class en sequence)
- **Opslaan:** sla je project op je **lokale harde schijf** op, nooit op een netwerkschijf, want dat kan het bestand beschadigen.
- **Bevriest het programma?** Druk Alt + spatie in het VP-venster, kies **Move** en verplaats het verborgen venstertje met de pijltjestoetsen. Start VP daarna opnieuw.
- **Use case diagram:** Diagram Navigator, rechtsklik op UML Diagrams, dan Use Case Diagram, New Use Case Diagram.
- **Class diagram:** Diagram Navigator, Class Diagram, New Class Diagram.
  - Een nieuwe klasse toont eerst enkel de naam. De vakken voor attributen en operaties verschijnen zodra je de eerste toevoegt (rechtsklik, Add Attribute of Add Operation).
  - **Multipliciteit en rol:** dubbelklik op het uiteinde van een association.
  - **Richting (navigeerbaarheid):** standaard "Unspecified". Dubbelklik op het uiteinde om een pijl toe te voegen.
  - **Aggregatie of compositie:** dubbelklik op het uiteinde en kies "Shared" (aggregatie) of "Composited" (compositie).
  - **Association class:** kies Association class in de zijbalk en trek een lijn tussen de klasse en de association.
  - **Abstract, derived of static:** rechtsklik, Open specification, en vink Abstract, Derived of Classifier (static) aan.
  - Interfaces en enumeraties staan ook in de zijbalk.
- **Sequence diagram:** Diagram Navigator, Sequence Diagram, New Sequence Diagram.
  - Sleep **actoren uit het use case diagram** en **klassen uit het class diagram** vanuit de Model Explorer naar je diagram.
  - Kies bij het neerzetten van een klasse **Lifeline** voor gewone methodes (instantie) en **Class** voor static methodes.
  - Bij een message kies je met rechtsklik, Select operation, een bestaande methode, of **Create operation** als ze nog niet bestaat.
  - Frames (opt, alt, loop): voeg een **Combined Fragment** toe en stel het type in via Open specification. Een voorwaarde (guard) zet je bij de Interaction Operands.

## 3. ERD: zo wordt je diagram beoordeeld
Het beoordelingsschema voor een datamodel ziet er zo uit (voorbeeld Academia Universalis, 57 punten):

| Onderdeel | Punten |
|---|---|
| Elke **entiteit** | 1 punt per entiteit (daar: 15) |
| Elke **1-op-veel relatie** | 1 punt per relatie (daar: 17) |
| **PK en AK** | 1 punt als elke kernentiteit een id als PK heeft en elke associatie-entiteit een juiste samengestelde PK/FK. 1 punt als alle entiteiten een AK hebben waar dat past. |
| Elke **FK** | 1 punt per FK (daar: 17) |
| Belangrijke **attributen** | 1 punt per belangrijk attribuut (daar: dateOfBirth, enrollmentDate, grade, credits) |
| **Beschrijvingen** van relaties | 2 punten |

- **Dus altijd in je ERD:** entiteiten, relaties (1 op *), **een nummer bij elke relatie**, **een FK met hetzelfde nummer**, de belangrijke attributen, een PK en een AK.
- **Beschrijvingen van relaties:** altijd in **twee richtingen**. Begin bij de "1" en lees de multipliciteit aan de andere kant. Voorbeeld: "Een lid heeft 1 club. Een club heeft 0 of meer leden."
- **Let op, op het examen:** FK-specs (NA/NNA, DTR/DTC/DTN), de beschrijvingen van relaties en de optionaliteit (0 of 1 voor de multipliciteit) maak je **enkel als de vraag erom vraagt**. Doe je het ongevraagd, dan verlies je tijd.
- **Namen:** entiteiten met hoofdletter en in enkelvoud, attributen met kleine letter, camelCase en in enkelvoud.

### De ERD-checklist (loop die af voor je uploadt)
1. Elke entiteit begint met een hoofdletter en is enkelvoud.
2. Elk attribuut begint met een kleine letter.
3. Alle attributen zijn camelCase.
4. Elke entiteit heeft een PK, bovenaan de attributen.
5. Elke PK is uniek, minimaal, heeft geen betekenis en is niet null.
6. Elke kernentiteit heeft minstens één alternate key.
7. Kernentiteiten hebben meestal een surrogate key.
8. Relaties zijn (opeenvolgend) genummerd.
9. De FK staat aan de **veel-kant** van elke relatie.
10. Elke FK heeft het nummer van zijn relatie.
11. Een FK bevat altijd de **volledige** PK van de 1-kant.
12. Een associatie-entiteit heeft twee keer 1..1.
13. Een 1..1 op een 1..* relatie komt niet voor (zo staat het letterlijk in de checklist).
14. Een 1..1 betekent dat de hele FK aan de veel-kant **NNA** is (nooit leeg).
15. Een 0..1 betekent dat de hele FK aan de veel-kant **NA** is (mag leeg).

- **Opgelet:** staat "age" in de opgave, bewaar dan het geboortedatum-attribuut (`dateOfBirth`). Een leeftijd verandert elk jaar. Zo staat het ook in het beoordelingsschema.
- **Let op:** als de opgave rapporten vraagt ("per categorie", "per jaar"), moet je ERD daar de attributen en relaties voor hebben.

## 4. FK-specs en beschrijvingen: zo schrijf je ze
Wanneer de vraag dit vraagt, leg je elke FK-spec uit voor een **gewone gebruiker**:
- **Geen technische woorden:** niet "primary key", "foreign key", "null", "id", "tabel" of "veld".
- **Niet vaag of algemeen:** je uitleg moet over dit voorbeeld gaan.
- **Voorbeelden bij CineMax:**
  - Optionaliteit 1..1: "Elke verhuring hoort bij precies één lid. Je kan geen verhuring bewaren zonder lid."
  - **DTR** (delete restricted): "Een lid dat nog verhuringen heeft, kan niet verwijderd worden."
  - **DTC** (delete cascades): "Verwijder je een film, dan verdwijnen ook alle gegevens over de acteurs in die film."
  - **DTN** (delete nullifies): "Verwijder je een instructeur, dan blijven de lessen bestaan, maar zonder instructeur."
- **Denk eraan:** DTN kan enkel als de FK leeg mag zijn (NA). Maakt de FK deel uit van de PK, dan kan DTN nooit.

## 5. Use case beschrijving: checklist
1. Minstens **Functionaliteit** en **Normaal verloop**. Voorwaarde en Alternatieven enkel als ze van toepassing zijn.
2. Functionaliteit volgens het patroon: "Als **actor** kan ik **naam van de use case**." De namen zijn dezelfde als in het diagram.
3. Het normale verloop begint **nadat** de actor de use case koos (geen stappen om de app te openen of te navigeren).
4. Het is een **schaakspel**: actie van de actor, reactie van het systeem. Je gebruikt overal de woorden "actor" en "systeem".
5. Enkel het **succesverhaal**, geen fouten, en in **actieve vorm**.
6. Elk alternatief heeft een eigen onderlijnde titel met korte uitleg.
7. Elke **passieve actor** staat in de beschrijving.
8. **Geen** implementatiedetails, technische fouten (verplicht veld leeg) of layout.
9. **Geen vage stappen**: niet "actor vult gegevens in", maar zeg welke gegevens. Niet "systeem toont informatie", maar welke.

## 6. De meest gemaakte fouten
- **Use case:** een klant als actor tekenen terwijl hij niets met het systeem doet. Include en extend omdraaien. Een use case een naam geven die niet overeenkomt met zijn beschrijving.
- **ERD:** een veel-op-veel rechtstreeks tekenen (altijd een associatie-entiteit). Een FK aan de verkeerde kant. Een FK zonder nummer. Een PK die geen surrogate key is maar wel leeg kan zijn (zoals een e-mailadres). Vergeten dat een rapport een attribuut nodig heeft.
- **Class diagram:** de holle driehoek de verkeerde kant op. Multipliciteit vergeten. Alles als attribuut zetten in plaats van als association.
- **Sequence:** een message zonder bijbehorende methode in het class diagram. Een zender die de ontvanger niet kan bereiken (geen association). Loop of opt vergeten bij herhaling of een voorwaarde.
- **GRASP:** een controller die alles zelf doet (bloated controller). `if` op een type in plaats van polymorfisme.
- **Java:** multipliciteit `*` niet als `ArrayList` vertalen. `extends` en `implements` verwisselen.

## 7. Eigen checklist voor de laatste 10 minuten
- Heb ik **elk** diagram gemaakt en geüpload als png of jpg?
- Is de tekst leesbaar en staan de namen juist gespeld?
- ERD: checklist hierboven afgelopen?
- Use case: elke ovaal heeft een actor en staat binnen de systeemgrens?
- Class diagram: multipliciteiten en pijlrichtingen gecontroleerd?
- Sequence: elke message komt uit een methode van de ontvanger?
- Geen tools of bestanden gedeeld tussen deel 1 en deel 2 (fraude)?
