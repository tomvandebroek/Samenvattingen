---
title: Application Security — Aanvullingen: SQLi, CVSS en rapportering
course: Application Security
---
# Application Security — Aanvullingen uit de cursustekst (SQLi, CVSS, rapport)

**Examen:** 70% Canvas-quiz over de theorie en 30% pentest. Deze pagina vult je andere AppSec-samenvattingen aan met wat de cursustekst en de SQLi-cursus **echt** zeggen. Vragen in de quiz gaan vaak over: herkennen wat een input doet, wat je bewezen hebt, en de juiste volgende stap.

## 1. SQL injection: wat de cursus uitlegt
- **Het idee:** een ontwikkelaar plakt gebruikersinput in een query. De input is voor hem **data**, maar de database krijgt ze als **deel van de query**.
- **Voorbeeld:** `category = '` + input + `' AND released = 1`.

| Input | Wat gebeurt er? |
|---|---|
| `Gifts` | Normale query: enkel vrijgegeven producten van Gifts. |
| `Gifts'--` | Sluit de string vroeg af en maakt de rest **commentaar**. De check `released = 1` valt weg, dus ook niet-vrijgegeven producten verschijnen. |
| `' OR 1=1--` | `OR 1=1` is altijd waar, dus **alle** producten worden getoond. |
| Gebruikersnaam `administrator'--` | De wachtwoordcheck wordt commentaar. Je logt in als administrator. |

- **Let op:** deze inputs hebben **geen kennis van het schema** nodig. Eén slecht beveiligde input is dus al een ernstige bevinding.

### Waar probeer je het? En hoe?
- **Elke waarde** die van het verzoek in een query kan komen: URL-parameters, formuliervelden, cookies en HTTP-headers.
- **Drie proeven:**
  1. **De enkele quote `'`:** een databasefout, lege pagina of andere statuscode betekent dat de input de query bereikt.
  2. **Boolean:** stuur een altijd-ware (`' OR 1=1--`) en een altijd-valse (`' OR 1=2--`) conditie. Verschillen de antwoorden, dan verandert je input de query.
  3. **Tijd:** laat de database wachten (sleep) en kijk of het antwoord seconden trager is.
- **Syntaxis verschilt per database** (MySQL, PostgreSQL, Oracle, SQL Server). Je gebruikt de PortSwigger SQL injection cheat sheet. Gebruik Burp Repeater en wijzig **één input per keer**.
- **Belangrijk:** een **fout alleen is nog geen SQL injection**. Een verbose databasefout bewijst dat input ongefilterd de database bereikt (dat is **information disclosure**). Voor een bevestigde SQLi heb je een payload nodig die het gedrag van de query **aantoonbaar** verandert (het boolean-paar of een tijdsvertraging). **Rapporteer wat je bewezen hebt, niet wat je veronderstelt.**
- **Alleen testen wat je mag testen:** deze proeven lijken op een echte aanval. Doe ze enkel op oefenlabs of doelen waarvoor je toestemming hebt.
- **sqlmap:** goed om een zwakte die je al begrijpt te bevestigen en uit te breiden. Behandel de uitvoer als **input, nooit als eindoordeel**. Jij moet het zelf kunnen aantonen en uitleggen.

### UNION-aanval: data lezen die je niet mag zien
**Een UNION plakt de resultaten van een tweede query aan de eerste, op voorwaarde dat beide evenveel kolommen met compatibele types hebben.** Je bouwt het stap voor stap op:
1. **Aantal kolommen bepalen:** verhoog het aantal `NULL`'s in `UNION SELECT NULL, NULL, ...` tot de fout verdwijnt, of gebruik `ORDER BY 1`, `2`, ... tot er een fout komt.
2. **Een kolom zoeken die tekst kan bevatten:** probeer elke positie met een string en kijk waar die op de pagina verschijnt.
3. **De data lezen:** zet de interessante kolommen op die plek, bv. `UNION SELECT NULL, username || ':' || password, NULL FROM users`.
- **Fout over een "ongelijk aantal kolommen"?** Voeg `NULL`-kolommen toe of weg tot de query lukt, en zoek dan een tekstkolom.

### Blind SQL injection (je ziet niets)
Je stelt de database **ja/nee-vragen** en leest het antwoord uit het gedrag. Elke proef geeft **één bit**.
- **Conditionele reacties:** `AND 1=1` toont een bericht, `AND 1=2` niet. Zo ga je teken per teken (functies zoals `SUBSTRING`: "is het eerste teken groter dan m?").
- **Conditionele fouten:** laat de database enkel een fout geven als je voorwaarde waar is.
- **Tijdsvertragingen:** laat de database enkel slapen als de voorwaarde waar is.
- **Opgelet:** de pagina geeft geen fouten, geen tekst en identieke antwoorden op `AND 1=1` en `AND 1=2`? Dan **is hij niet veilig**. Je gaat verder met **conditionele fouten of een tijdsvertraging**.
- **Zin om te onthouden:** een tool stelt in jouw plaats een lange reeks ja/nee-vragen.

### De oplossing: parameterized queries
- **Nooit** de structuur van een query uit input opbouwen. Een **prepared statement** houdt de query als vaste constante en geeft de input **apart** als data door: `prepare("... WHERE category = ? AND released = 1")` en `execute([$category])`.
- De database compileert eerst de query en voegt de waarde daarna toe. Een quote in de input kan de string niet meer afsluiten.
- **Twee beperkingen:**
  1. Een parameter werkt enkel voor **data**. Wil de input een tabelnaam, kolomnaam of `ORDER BY` kiezen (dus structuur), gebruik dan een **allow-list**: kies uit een vaste lijst en weiger de rest.
  2. Het beschermt **de query**, niet het hele systeem. Combineer met **least privilege**: het databaseaccount mag geen tabellen lezen die het niet nodig heeft.
- **In een rapport** geef je: de plek, de stappen om het te reproduceren en deze oplossing, geschreven voor het team dat ze moet toepassen.

## 2. CVSS: elke metric precies
- **CVSS** is een open raamwerk om de **ernst** van een kwetsbaarheid te beschrijven. Het is **geen risicomaat**.
- **Baseline** geeft een score van **0 tot 10**. **Temporal** en **Environmental** passen die score aan.

| Metric | Betekenis | Waarden |
|---|---|---|
| **AV** Attack Vector | Hoe kom je bij het doelwit? | **N**etwork, **A**djacent, **L**ocal, **P**hysical |
| **AC** Attack Complexity | Welke voorwaarden buiten jouw controle moeten kloppen? | **L**ow, **H**igh |
| **PR** Privileges Required | Welke rechten heb je vooraf nodig? | **N**one, **L**ow, **H**igh |
| **UI** User Interaction | Moet een andere gebruiker meewerken? | **N**one, **R**equired |
| **S** Scope | Raakt het ook andere componenten buiten de eigen grens? | **U**nchanged, **C**hanged |
| **C**onfidentiality | Impact op vertrouwelijkheid | **N**one, **L**ow, **H**igh |
| **I**ntegrity | Impact op betrouwbaarheid van de data | **N**one, **L**ow, **H**igh |
| **A**vailability | Impact op beschikbaarheid | **N**one, **L**ow, **H**igh |

- **Scope-voorbeeld:** een **SQL injection** heeft meestal **Changed** scope (S:C), want ze raakt ook de databaseserver en niet enkel de webapp.
- **Een vector string lezen:** `CVSS:3.1/AV:N/AC:H/PR:H/UI:N/S:C/C:L/I:H/A:L` betekent: via het netwerk (N), hoge complexiteit (H), hoge rechten nodig (H), geen gebruikersinteractie (N), scope verandert (C), lage impact op vertrouwelijkheid (L), hoge op integriteit (H) en lage op beschikbaarheid (L).
- **Let op:** in de cursustekst staat een vergissing. Daar staat bij `AV:N/AC:H/PR:L/UI:N` dat "Attack Vector High" is. Dat klopt niet: `AV:N` betekent **Network**.

### Temporal en Environmental
- **Temporal** (verandert in de tijd door externe gebeurtenissen), optioneel:
  - **Exploit Code Maturity (E):** Not Defined, Unproven, Proof-of-Concept, Functional, High.
  - **Remediation Level (RL):** Not Defined, Official Fix, Temporary Fix, Workaround, Unavailable.
  - **Report Confidence (RC):** Not Defined, Unknown, Reasonable, Confirmed.
- **Environmental** (jouw eigen omgeving), optioneel: een hoge baseline kan lager worden als je al een patch of firewallregel hebt. Een lage baseline kan hoger worden als je systeem kritiek is. Elke baselinemetric kan **overschreven** worden.
- **Wat is de NVD?** De National Vulnerability Database van NIST geeft CVSS-scores voor bijna alle gekende kwetsbaarheden. Elke kwetsbaarheid daar heeft een **CVE-nummer**. Handig bron: cvedetails.com.
- **Rekenen:** gebruik een **calculator** (first.org of NVD). De officiële documentatie heeft stroomschema's om de juiste waarden te kiezen.

## 3. OWASP Risk Rating
**Formule: Risk = Likelihood x Impact.** De stappen:
1. Het risico **identificeren**.
2. **Likelihood** inschatten: vaardigheid en motief van de aanvaller, kans, grootte van de groep, hoe makkelijk te vinden, hoe makkelijk uit te buiten, bekendheid en de kans op detectie.
3. **Impact** inschatten: verlies van vertrouwelijkheid, integriteit, beschikbaarheid en verantwoordelijkheid, financiële schade, reputatieschade, niet-naleving en privacyschending.
4. De **ernst** bepalen door likelihood en impact te combineren.
5. **Beslissen wat te herstellen.**
6. Het model **aanpassen** aan je organisatie.

## 4. Waarom en hoe rapporteren
- **Waarom?** Samen verdedigen, exploitatie sneller voorkomen, regelgeving (zoals de **GDPR**) naleven en de security posture verbeteren (trends zien, betere controles).
- **Waarom ook analyseren?** Niet elke kwetsbaarheid is even erg. De analyse helpt kleine problemen te onderscheiden van ernstige die meteen aandacht nodig hebben.
- **Drie hoofdonderdelen van een rapport:** een **executive summary**, een **overzicht van de scope** en de **bevindingen** (het hoofdgedeelte).
- **Executive summary:** voor beslissers, op het begin. **List of findings:** gesorteerd op ernst. **Recommendations:** op hoog niveau, voor een stappenplan.
- **Scoping:** de **lijst van assets** (IP-adressen, URL's, applicatienamen), de **methodologie** (scans, handmatig testen, tools, verwijzingen naar OWASP Top 10, WSTG, een risk rating). De volledige methodologie staat vaak in de bijlage.
- **Elke bevinding:** ernst (Low, Medium, High, Critical), **beschrijving**, **Proof of Concept of stappen om te reproduceren** (screenshots of volledige HTTP-requests en -responses), **impact/risico** (verwijs naar vertrouwelijkheid, integriteit en beschikbaarheid) en **aanbeveling** (met verwijzingen voor ontwikkelaars).
- **Tools:** **Dradis** (centraliseert resultaten, exporteert naar Word, Excel, HTML, CSV, XML; gratis Community Edition, één project tegelijk), **Faraday** (meer dan 150 integraties, ontdubbelt automatisch, zit in Kali Linux) en **PwnDoc** (gratis, open source, Docx-rapporten, meertalig, meerdere gebruikers).

## 5. Test jezelf (met antwoorden)
- **In het winkelvoorbeeld voegt je `Gifts' OR 1=1--` in. Wat gebeurt er?** De string sluit vroeg, `OR 1=1` is altijd waar, dus alle producten komen terug.
- **Een quote geeft een uitgebreide fout, maar de boolean-proeven geven dezelfde pagina. Wat is bewezen?** Enkel dat ongefilterde input de database bereikt en fouten lekt. De injection zelf is **niet** bevestigd.
- **Je UNION geeft een fout over het aantal kolommen. Wat nu?** NULL-kolommen toevoegen of weglaten tot het lukt, en dan een tekstkolom zoeken.
- **Geen fouten, geen tekst, identieke antwoorden op `AND 1=1` en `AND 1=2`. Wat nu?** Conditionele fouten of een tijdsvertraging.
- **Wat is het verschil tussen vulnerability, threat en exploit?** Zwakke plek (lage muur), potentieel gevaar (leger) en de techniek om de zwakke plek uit te buiten (belegeringsmachine).
- **Wat zegt CVSS niet?** Het risico. Het geeft enkel de **ernst**.
- **Waarom heeft SQLi vaak scope Changed?** Omdat ook de databaseserver geraakt wordt.
