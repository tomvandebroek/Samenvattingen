---
title: Application Security — Aanvullingen: SQLi, CVSS en rapportering
course: Application Security
---
# Application Security — verdieping: SQLi, CVSS en risico

**Examen:** 70% Canvas-quiz over de theorie en 30% pentest. Dit bestand is de **verdieping** bij "Kwetsbaarheden" (SQLi) en "SDLC, testmethode en rapportering" (rapport). Quizvragen gaan vaak over: herkennen wat een invoer doet, wat je **bewezen** hebt, en de juiste **volgende stap**.

## Overzicht: wat zit hierin?
| Deel | Onderwerp | Kernvraag |
|---|---|---|
| 1 | SQL injection stap voor stap | Hoe zoek, bewijs en gebruik je SQLi? |
| 2 | De oplossing: parameterized queries | Hoe voorkom je het? |
| 3 | CVSS | Hoe **ernstig** is een kwetsbaarheid? |
| 4 | OWASP Risk Rating | Hoe **groot is het risico** voor ons? |
| 5 | Een SQLi-bevinding opschrijven | Hoe meld je het aan het team? |

## 1. SQL injection stap voor stap
### 1.1 Het idee
- **Kort gezegd:** een developer plakt gebruikersinvoer in een query. Voor hem is de invoer **data**, maar de database ziet ze als **deel van de query**.
- **Voorbeeld:** `category = '` + invoer + `' AND released = 1`.

| Invoer | Wat gebeurt er? |
|---|---|
| `Gifts` | Normale query: enkel vrijgegeven producten van Gifts. |
| `Gifts'--` | De string sluit vroeg en de rest wordt **commentaar**. De check `released = 1` valt weg, dus ook niet-vrijgegeven producten verschijnen. |
| `' OR 1=1--` | `OR 1=1` is altijd waar, dus **alle** producten worden getoond. |
| Gebruikersnaam `administrator'--` | De wachtwoordcheck wordt commentaar. Je logt in als administrator. |

- **Let op:** deze invoer heeft **geen kennis van het schema** nodig (de namen van tabellen en kolommen). Eén slecht beveiligde invoer is dus al een ernstige bevinding.

### 1.2 Waar en hoe zoek je het?
- **Waar:** bij **elke waarde** die van het request in een query kan komen: URL-parameters, formuliervelden, cookies en HTTP-headers.
- **Drie proeven:**
  1. **De enkele quote `'`:** een databasefout, lege pagina of andere statuscode betekent dat de invoer de query bereikt.
  2. **Boolean:** stuur een altijd-ware (`' OR 1=1--`) en een altijd-valse (`' OR 1=2--`) voorwaarde. Verschillen de antwoorden, dan verandert je invoer de query.
  3. **Tijd:** laat de database wachten (sleep) en kijk of het antwoord seconden trager is.
- **De syntaxis verschilt per database** (MySQL, PostgreSQL, Oracle, SQL Server). Gebruik de **PortSwigger SQL injection cheat sheet**. Gebruik Burp Repeater en wijzig **één invoer per keer**.
- **Let op, belangrijk:** een **fout alleen is nog geen SQL injection**. Een uitgebreide databasefout bewijst dat invoer ongefilterd de database bereikt (dat is **information disclosure**). Voor een bevestigde SQLi heb je een payload nodig die het gedrag van de query **aantoonbaar** verandert (het boolean-paar of een tijdsvertraging). **Rapporteer wat je bewezen hebt, niet wat je veronderstelt.**
- **Alleen testen wat je mag testen:** deze proeven lijken op een echte aanval. Doe ze enkel op oefenlabs of doelen waarvoor je toestemming hebt.
- **sqlmap:** goed om een zwakte die je al begrijpt te bevestigen en uit te breiden. Behandel de uitvoer als **invoer voor je eigen denken, nooit als eindoordeel**. Jij moet het zelf kunnen aantonen en uitleggen. (Een tool stelt in jouw plaats een lange reeks ja/nee-vragen.)

### 1.3 De drie soorten
| Soort | Wat zie je? | Voorbeeld |
|---|---|---|
| **In-band** | Het resultaat komt op dezelfde pagina | **UNION**, authenticatie omzeilen |
| **Blind** | Niets, je leest het antwoord uit het **gedrag** | Boolean-based, time-based |
| **Out-of-band** | De data gaat via een **ander kanaal** | DNS- of HTTP-oproep naar de aanvaller (bv. `xp_dirtree` bij SQL Server) |

### 1.4 UNION: data lezen die je niet mag zien
- **Kort gezegd:** een UNION plakt de resultaten van een **tweede query** aan de eerste, op voorwaarde dat beide **evenveel kolommen** hebben met **compatibele types**.
- **Stappen:**
  1. **Aantal kolommen bepalen:** verhoog het aantal `NULL`'s in `UNION SELECT NULL, NULL, ...` tot de fout verdwijnt, of gebruik `ORDER BY 1`, `2`, ... tot er een fout komt.
  2. **Een kolom zoeken die tekst kan bevatten:** probeer elke positie met een string en kijk waar die op de pagina verschijnt.
  3. **De data lezen:** zet de interessante kolommen op die plek, bv. `UNION SELECT NULL, username || ':' || password, NULL FROM users`.
- **Fout over een "ongelijk aantal kolommen"?** Voeg `NULL`-kolommen toe of weg tot de query lukt, en zoek dan een tekstkolom.

### 1.5 Blind SQL injection: je ziet niets
- **Kort gezegd:** je stelt de database **ja/nee-vragen** en leest het antwoord uit het gedrag. Elke proef geeft **één bit** (ja of nee).
- **Drie technieken:**
  - **Conditionele reacties:** `AND 1=1` toont een bericht, `AND 1=2` niet. Zo ga je teken per teken (met functies zoals `SUBSTRING`: "is het eerste teken groter dan m?").
  - **Conditionele fouten:** de database geeft enkel een fout als je voorwaarde waar is.
  - **Tijdsvertragingen:** de database slaapt enkel als de voorwaarde waar is.
- **Let op:** geeft de pagina geen fouten, geen tekst en identieke antwoorden op `AND 1=1` en `AND 1=2`? Dan **is hij niet veilig**. Ga verder met **conditionele fouten of een tijdsvertraging**.

## 2. De oplossing: parameterized queries
- **Kort gezegd:** bouw de structuur van een query **nooit** uit invoer op. Een **prepared statement** houdt de query als vaste constante en geeft de invoer **apart** door als data.
- **Voorbeeld:** `prepare("... WHERE category = ? AND released = 1")` en dan `execute([$category])`.
- **Waarom werkt het?** De database compileert eerst de query en voegt de waarde daarna toe. Een quote in de invoer kan de string niet meer afsluiten.
- **Twee beperkingen:**
  1. Een parameter werkt enkel voor **data**. Wil de invoer een tabelnaam, kolomnaam of `ORDER BY` kiezen (dus structuur), gebruik dan een **allow-list**: kies uit een vaste lijst en weiger de rest.
  2. Het beschermt **de query**, niet het hele systeem. Combineer met **least privilege**: het databaseaccount mag geen tabellen lezen die het niet nodig heeft.

## 3. CVSS: hoe ernstig is het?
- **Kort gezegd:** **CVSS** (Common Vulnerability Scoring System) is een open raamwerk dat de **ernst** (severity) van een kwetsbaarheid uitdrukt, van **0 tot 10**. Het is **geen risicomaat**: het kijkt niet naar jouw bedrijf.
- **Drie groepen metrics:**
  - **Baseline:** de eigenschappen van de kwetsbaarheid zelf. Geeft de score van 0 tot 10.
  - **Temporal:** verandert in de tijd door externe gebeurtenissen (bv. bestaat er al een exploit?). Optioneel.
  - **Environmental:** specifiek voor jouw omgeving. Optioneel.

### 3.1 De baseline-letters
| Letter | Wat betekent het? | Vraag | Waarden |
|---|---|---|---|
| **AV** | Attack Vector | Hoe kom je bij het doelwit? | **N**etwork, **A**djacent, **L**ocal, **P**hysical |
| **AC** | Attack Complexity | Welke voorwaarden buiten jouw controle moeten kloppen? | **L**ow, **H**igh |
| **PR** | Privileges Required | Welke rechten heb je vooraf nodig? | **N**one, **L**ow, **H**igh |
| **UI** | User Interaction | Moet een andere gebruiker meewerken? | **N**one, **R**equired |
| **S** | Scope | Raakt het ook andere componenten buiten de eigen grens? | **U**nchanged, **C**hanged |
| **C** | Confidentiality | Impact op vertrouwelijkheid | **N**one, **L**ow, **H**igh |
| **I** | Integrity | Impact op betrouwbaarheid van de data | **N**one, **L**ow, **H**igh |
| **A** | Availability | Impact op beschikbaarheid | **N**one, **L**ow, **H**igh |

- **Scope-voorbeeld:** een **SQL injection** heeft meestal **Changed** scope (S:C), want ze raakt ook de databaseserver en niet enkel de webapp.

### 3.2 Een vector string lezen
- Voorbeeld: `CVSS:3.1/AV:N/AC:H/PR:H/UI:N/S:C/C:L/I:H/A:L`.
- **Lees het van links naar rechts:** via het netwerk (N), hoge complexiteit (H), hoge rechten nodig (H), geen gebruikersinteractie (N), scope verandert (C), lage impact op vertrouwelijkheid (L), hoge op integriteit (H) en lage op beschikbaarheid (L).
- **Let op:** in de cursustekst staat een vergissing. Daar staat bij `AV:N/AC:H/PR:L/UI:N` dat "Attack Vector High" is. Dat klopt niet: `AV:N` betekent **Network**.
- **Rekenen:** niet met de hand. Gebruik een **CVSS-calculator** (first.org of NVD). De officiële documentatie heeft stroomschema's om de juiste waarden te kiezen.

### 3.3 Temporal en Environmental
- **Temporal** (optioneel):
  - **Exploit Code Maturity (E):** Not Defined, Unproven, Proof-of-Concept, Functional, High. Hoe klaar is de aanvalscode?
  - **Remediation Level (RL):** Not Defined, Official Fix, Temporary Fix, Workaround, Unavailable. Is er een oplossing?
  - **Report Confidence (RC):** Not Defined, Unknown, Reasonable, Confirmed. Hoe zeker is het dat de fout echt bestaat?
- **Environmental** (jouw omgeving, optioneel): een hoge baseline kan **lager** worden als je al een patch of firewallregel hebt. Een lage baseline kan **hoger** worden als je systeem kritiek is. Elke baselinemetric kan **overschreven** worden.
- **NVD:** de **National Vulnerability Database** van NIST geeft CVSS-scores voor bijna alle gekende kwetsbaarheden. Elke kwetsbaarheid daar heeft een **CVE-nummer**. Handige bron: cvedetails.com.

## 4. OWASP Risk Rating: hoe groot is het risico?
- **Formule:** **Risk = Likelihood x Impact** (kans maal gevolg).
- **De 6 stappen:**
  1. Het risico **identificeren**.
  2. **Likelihood** inschatten: vaardigheid en motief van de aanvaller, kans, grootte van de groep, hoe makkelijk te vinden, hoe makkelijk uit te buiten, bekendheid en de kans op detectie.
  3. **Impact** inschatten: verlies van vertrouwelijkheid, integriteit, beschikbaarheid en verantwoordelijkheid, financiële schade, reputatieschade, niet-naleving en privacyschending.
  4. De **ernst** bepalen door likelihood en impact te combineren.
  5. **Beslissen wat te herstellen.**
  6. Het model **aanpassen** aan je organisatie.
- **CVSS tegenover Risk Rating:** CVSS meet hoe **ernstig de kwetsbaarheid zelf** is. Risk Rating meet hoe groot het risico is **voor jouw organisatie**.

## 5. Een SQLi-bevinding opschrijven
- **Kort gezegd:** een goede bevinding laat een collega-developer alles zonder vragen **nadoen** en **oplossen**.
- **Geef steeds:**
  1. **De plek:** welk endpoint en welke parameter.
  2. **De stappen om het te reproduceren:** de exacte requests, met screenshots of volledige HTTP-requests en -responses.
  3. **Wat je bewezen hebt:** bv. het boolean-paar of de tijdsvertraging, niet enkel "ik kreeg een fout".
  4. **De oplossing:** prepared statements en least privilege, geschreven voor het team dat ze moet toepassen.
- **Meer over de opbouw van een rapport:** zie "SDLC, testmethode en rapportering".

## Test jezelf
- **In het winkelvoorbeeld voeg je `Gifts' OR 1=1--` in. Wat gebeurt er?** De string sluit vroeg, `OR 1=1` is altijd waar, dus alle producten komen terug.
- **Een quote geeft een uitgebreide fout, maar de boolean-proeven geven dezelfde pagina. Wat is bewezen?** Enkel dat ongefilterde invoer de database bereikt en fouten lekt. De injection zelf is **niet** bevestigd.
- **Je UNION geeft een fout over het aantal kolommen. Wat nu?** NULL-kolommen toevoegen of weglaten tot het lukt, en dan een tekstkolom zoeken.
- **Geen fouten, geen tekst, identieke antwoorden op `AND 1=1` en `AND 1=2`. Wat nu?** Conditionele fouten of een tijdsvertraging.
- **Wat zegt CVSS niet?** Het risico. Het geeft enkel de **ernst**.
- **Waarom heeft SQLi vaak scope Changed?** Omdat ook de databaseserver geraakt wordt.
- **Welke formule hoort bij OWASP Risk Rating?** Risk = Likelihood x Impact.
