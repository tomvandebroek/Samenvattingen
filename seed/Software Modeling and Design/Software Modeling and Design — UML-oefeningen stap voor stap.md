---
title: Software Modeling and Design — UML-oefeningen stap voor stap
course: Software Modeling and Design
---
# SMD — Use case, sequence, GRASP en Java: oefeningen stap voor stap

**Zo oefen je:** probeer elke oefening eerst zelf in Visual Paradigm. De oplossingen zijn **voorbeelden**: een andere goede oplossing is mogelijk, zolang ze klopt met de opgave en de checklists.

## 1. Use case diagram: Woodcraft Studio
**Opgave in het kort:** een meubelmakerij maakt meubels op maat. Klanten stellen met een baliemedewerker hun meubel samen en betalen een voorschot van 15% (cash of Payconiq). Daarna wordt de productie gepland. Ambachtslieden werken aan stations, scannen een barcode en zien klantspecificaties, taken en productiegeschiedenis. De productiemanager maakt een materiaallijst (bill of materials). Het magazijn vult stations aan. Op het einde van de dag bestelt het systeem automatisch bij leveranciers als het minimum onderschreden wordt. Oud materiaal (meer dan 12 maanden) wordt 10% goedkoper. De verkoopmanager beheert prijsregels. Financiën maakt facturen en betaalt leveranciers na goedkeuring van de financieel manager. Na levering is er **after-sales** met garantiecontrole.

### Stap 1: de systeemgrens en actoren
- **Systeem:** het informatiesysteem van Woodcraft Studio.
- **Actoren (actief):** Desk employee (baliemedewerker), Craftsman, Production manager, Warehouse clerk, Sales manager, Finance employee, Financial manager.
- **Passieve actoren (ze krijgen of geven gegevens uit zichzelf niet):** Payconiq (betaalsysteem), Supplier (ontvangt de automatische bestelling).
- **Geen actor:** Customer. De klant werkt samen met de baliemedewerker en praat niet zelf met het systeem. Dient hij online een herstelaanvraag in, dan wordt hij wel actor voor die use case.
- **Het systeem zelf** (tijd: "op het einde van de dag") is geen actor. Het is een **automatische use case**.

### Stap 2: use cases per actor
| Actor | Use cases |
|---|---|
| Desk employee | Configure furniture, Confirm order, Register deposit payment |
| Craftsman | View station information, Request fast delivery |
| Production manager | Manage bill of materials, Send repair cost estimate |
| Warehouse clerk | Replenish station inventory, Handle fast delivery request |
| Sales manager | Manage pricing and discount rules |
| Finance employee | Generate customer invoice, Record supplier invoice, View sales and purchase figures |
| Financial manager | Authorize payment of supplier invoices |
| Customer (online) | Submit repair request |

### Stap 3: include en extend
- **Include (altijd):** "Confirm order" **include** "Register deposit payment". Zonder voorschot gaat de bestelling nooit naar productie.
- **Extend (soms):** "Submit repair request" **extend** met "Send repair cost estimate" enkel als het meubel buiten de garantie valt.
- **Secondary use cases ("beheren"):** "Manage bill of materials", "Manage pricing rules" en "Manage system users" zijn use cases die iets in het systeem aanpassen zodat anderen er gebruik van kunnen maken.
- **Pijlrichting:** `include` loopt van de hoofd-use case naar de verplichte use case. `extend` loopt van het optionele extra naar de hoofd-use case.

### Stap 4: use case beschrijving schrijven (voorbeeld "Request fast delivery")
**Functionaliteit:** Als craftsman kan ik een snelle levering aanvragen.

**Normaal verloop:**
1. Het systeem toont het materiaal dat in het station beschikbaar is.
2. De actor kiest het ontbrekende materiaal en geeft de hoeveelheid.
3. Het systeem toont het aanvraagoverzicht met materiaal, hoeveelheid en station.
4. De actor bevestigt de aanvraag.
5. Het systeem stuurt de aanvraag naar de warehouse clerk en toont een bevestiging.

**Alternatieven:**
- **Materiaal staat niet in het centrale magazijn:** het systeem meldt dit aan de actor.

- **Controleer met de checklist:** de beschrijving begint na het kiezen van de use case, gebruikt "actor" en "systeem", bevat enkel het succesverhaal en geen layout of technische foutjes.

## 2. Sequence diagram: zo bouw je het op
**Werkwijze (altijd dezelfde):**
1. Zet bovenaan de **actor** en de **objecten** uit de scenariotekst.
2. Elke zin in het scenario wordt **één of meer messages**, van boven naar onder.
3. Noem een message als **opdracht aan de ontvanger** (bv. `addProduct(code)`).
4. Een return teken je **enkel** als de waarde verder gebruikt wordt.
5. Een voorwaarde ("als") wordt een **opt** of **alt**. Een herhaling ("voor elk") wordt een **loop**.
6. Elke message moet een **methode** zijn van de ontvangende klasse. Bestaat ze nog niet, voeg ze toe aan het class diagram.
7. De zender moet de ontvanger **kunnen bereiken**: er moet een association zijn.

### Oefening A: Update stock (magazijn)
**Scenario:** de medewerker houdt een kopie van de producten voor de scanner. Hij tikt het aantal in. Het systeem past de voorraad van het producttype aan. Er zijn een `WarehouseConsole` en één `Inventory` met alle `ProductType`-objecten. De Inventory zoekt een producttype via de gescande code.

| Stap | Message |
|---|---|
| 1 | Employee naar `WarehouseConsole`: `scan(code)` |
| 2 | `WarehouseConsole` naar `Inventory`: `findProductType(code)` |
| 3 | `Inventory` geeft het `ProductType` terug (return, want het wordt verder gebruikt) |
| 4 | Employee naar `WarehouseConsole`: `enterQuantity(n)` |
| 5 | `WarehouseConsole` naar `ProductType`: `increaseStock(n)` |

### Oefening B: Register loan (bibliotheek)
**Scenario:** de bibliothecaris scant de leeskaart. Het scherm toont het lid. Als het aantal geleende boeken kleiner is dan 10, wordt het boekexemplaar gescand en registreert het systeem de uitlening.

| Stap | Message |
|---|---|
| 1 | Librarian naar het systeem: `scanReaderCard(cardId)` |
| 2 | Het systeem zoekt het `Member`-object en toont de gegevens (return) |
| 3 | **opt** met voorwaarde `[aantal geleende boeken < 10]` |
| 4 | Librarian: `scanBookCopy(copyId)` |
| 5 | Systeem naar `Member`: `borrow(bookCopy)` |
| 6 | `Member` maakt een `Loan` aan (pijl naar de nieuwe lifeline = **object-creatie**) |

- **Wat is het sleutelpunt?** Het lid beslist of het mag lenen (Information Expert) en maakt zelf de `Loan` (Creator).

### Oefening C: Sell product (kassa)
**Scenario:** de kassa krijgt een signaal van de scanner. Is er nog geen bon, dan wordt een nieuwe aangemaakt. De kassa zoekt het product via de barcode, verlaagt de voorraad met 1 en zet naam en prijs op de bon.

| Stap | Message |
|---|---|
| 1 | Scanner naar `CashRegister`: `productScanned(barcode)` |
| 2 | **opt** `[geen huidige bon]`: `CashRegister` maakt een `Receipt` (object-creatie) |
| 3 | `CashRegister` naar `Inventory`: `findProduct(barcode)` met return `product` |
| 4 | `CashRegister` naar `Product`: `decreaseStock()` |
| 5 | `CashRegister` naar `Receipt`: `addLine(name, price)` |

### Veelgemaakte fouten
- **Een message zonder methode** in het class diagram, of een methode op de verkeerde klasse.
- **Een zender die de ontvanger niet kent:** teken of controleer de association.
- **Geen opt of loop** bij een voorwaarde of herhaling.
- **Te veel returns:** teken ze alleen als ze gebruikt worden.

## 3. GRASP en DDD: de schendingen herkennen
**Checklist die je bij elk codevoorbeeld afloopt:**

| Regel | Vraag |
|---|---|
| **Information Expert** | Doet de klasse die de gegevens heeft ook het werk? |
| **Creator** | Maakt de klasse die het object bevat het ook aan? |
| **Controller** | Delegeert de controller, of doet hij het werk zelf? |
| **High Cohesion** | Heeft elke klasse één duidelijke taak? |
| **Low Coupling** | Hoeveel klassen raakt één wijziging? |
| **Polymorfisme** | Is er een `if/else` op een type? |
| **Rich domain model** | Hebben objecten gedrag en bewaken ze hun eigen regels? |
| **Law of Demeter** | Praat je met vrienden, niet met vreemden? ("Tell, don't ask") |

### Voorbeeld 1: LibraryManager doet alles
```
public class LibraryManager {
  void addMember(String name) {...}
  void addBook(String title) {...}
  void borrowBook(String memberId, String bookId) {... controle + registratie + vervaldatum ...}
  void returnBook(...) {... boete + registratie ...}
  void searchBooks(String keyword) {...}
  void saveToDatabase() {... SQL ...}
}
```
- **Wat gaat er fout?** **High Cohesion**: zes taken in één klasse (leden, boeken, uitleningen, boetes, zoeken, opslaan). **Bloated controller**: hij ontvangt de events maar doet alles zelf. **Information Expert**: beschikbaarheid hoort bij het exemplaar, lidmaatschap bij het lid, vervaldatum en boete bij de uitlening. **Low Coupling**: elke wijziging raakt deze ene klasse. **Rich domain model**: Member, Book en Loan zijn kale dataklassen.
- **Wat is wel goed?** Creator: de bibliotheek bevat de leden en boeken, dus ze mag ze aanmaken.
- **Oplossing:** `Library` delegeert (`member.borrow(copy)`, `loan.close(date)`). `Member` bewaakt "maximaal 10 boeken" en maakt de `Loan`. `BookCopy` heeft `isAvailable()`. `Loan` heeft `dueDate()`, `close()` en `calculateFine()`. Zoeken en opslaan krijgen elk een eigen klasse (`Catalog`, `Storage`).

### Voorbeeld 2: BankingController rekent zelf
```
public void transfer(String fromId, String toId, double amount) {
  Account from = Database.getAccount(fromId);
  ...
  if (from.getBalance() >= amount) {
    from.setBalance(from.getBalance() - amount);
    to.setBalance(to.getBalance() + amount);
    ...
```
- **Wat gaat er fout?** De controller rekent en controleert zelf (**bloated controller**). `Account` bezit het saldo, dus `Account` moet controleren en wijzigen (**Information Expert**). `setBalance()` laat iedereen de regel "saldo nooit onder 0" breken (**rich domain model**). De controller vraagt het saldo, rekent en zet het terug in plaats van het de account te vertellen (**Law of Demeter / Tell, don't ask**). Hij print ook en roept een static database aan (**cohesie en koppeling**).
- **Oplossing:** `Account` krijgt `withdraw(amount)` (met de regel erin), `deposit(amount)` en `transferTo(to, amount)`. De controller doet enkel `from.transferTo(to, amount)`. Geen `setBalance()`. Printen en opslaan blijven buiten `Account`.

### Voorbeeld 3: LabelPrinter met een if/else op het type
```
if (p.getType().equals("BOX")) {...}
else if (p.getType().equals("ENVELOPE")) {...}
else if (p.getType().equals("TUBE")) {...}
```
- **Wat gaat er fout?** Een `if/else` op een type: schendt **Polymorfisme**. Elk nieuw type betekent de printer aanpassen.
- **Oplossing:** een abstracte klasse of interface `Package` met een methode `label()`. Elk type (`Box`, `Envelope`, `Tube`) implementeert zijn eigen label. De printer roept enkel `p.label()` aan.

### Eerder gezien (uit PRAKTIJK)
- **Creator:** `Bike` maakt zelf `Wheel` en `Frame` aan in plaats van ze als parameter te krijgen.
- **Low Coupling:** `Drawing` kent enkel de interface `Figure`, niet `Square` en `Triangle`.

## 4. Van klassendiagram naar Java: spiekbriefje
| In het diagram | In Java |
|---|---|
| Klasse | `class Naam { private ...; }` met private attributen en getters/setters |
| Association met multipliciteit 1 | Een attribuut van het andere type: `private Date birthday;` |
| Association met multipliciteit `*` | Een collectie: `private ArrayList<Player> playerList;` |
| Gerichte association | Enkel de klasse aan de pijlkant kent de andere |
| Holle driehoek (generalisatie) | `class Cat extends Pet` |
| Gestippelde holle driehoek (interface) | `class Rectangle implements Shape` |
| Compositie (gevulde ruit) | Het geheel maakt de delen zelf aan in zijn constructor |
| Abstracte klasse of methode | `abstract` |

- **Polymorfisme:** `Pet animal = new Cat("Minoes"); animal.makeNoise();` roept de versie van **Cat** aan (dynamic binding). Het statische type is `Pet`, het dynamische type is `Cat`.
- **Loose coupling:** werk met het interface-type (`Shape figure = new Rectangle();`), zo kan je later een ander type kiezen zonder de rest aan te passen.

## 5. Van analyse naar implementatie (C6)
- **Drie stadia:** het **domeindiagram** toont enkel de werkelijkheid. Het **applicatiediagram** toont de keuzes over **hoe** het systeem werkt. Het **implementatiediagram** toont **exact** hoe het werkt, volledig.
- **Wat doe je in applicatie en implementatie?**
  1. **Informatie samenbrengen** in het class diagram: messages uit het sequence diagram worden operaties met return values. Controleer of zenders hun ontvangers kunnen bereiken.
  2. **Klassen in de diepte uitwerken:** navigatie van associaties, types en waardebereik van attributen, parameters en pre-/postcondities van operaties.
  3. **Klassen in de breedte toevoegen:** **Views** (presentatie), **Controllers** (op basis van use cases), en implementatieklassen zoals utility- en opslagklassen.
- **MVC in Spring Boot met JPA:**
  - **Model:** domeinklassen met private attributen, getters/setters, associaties als attributen en `extends` voor overerving.
  - **Repository:** haalt data op en slaat ze op, en kan collecties van domeinobjecten teruggeven. De databank blijft automatisch gesynchroniseerd (nieuwe objecten, wijzigingen, verwijderingen).
  - **(Rest)Controller:** klasse met `@Controller` of `@RestController`. Ontvangt HTTP-requests, laadt en stuurt modellen of toont views. Er wordt maar **één instantie** aangemaakt (singleton).
  - **View:** server-code die HTML genereert (met JavaScript en CSS aan de clientzijde).
- **Waarom controller en logica scheiden?** Zo kan je dezelfde bedrijfslogica in een andere omgeving hergebruiken.
