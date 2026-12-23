---
title: Application Security — Overzicht en eindquiz (start hier)
course: Application Security
---
# Application Security — overzicht en eindquiz

**Examen:** 70% Canvas-quiz over de theorie en 30% de pentest (ShopMore). De exacte vorm staat niet op Canvas. Leer daarom vooral: **wat is het, hoe herken je het, hoe voorkom je het.**

## 1. Welke samenvatting lees je wanneer?
Lees ze in deze volgorde. Elk bestand bouwt voort op het vorige.

| Stap | Bestand | Wat leer je? |
|---|---|---|
| 1 | **Kwetsbaarheden (SQLi, XSS, CSRF en meer)** | De 11 aanvallen in 5 groepen, met voorbeeld en bescherming |
| 2 | **Aanvullingen: SQLi, CVSS en rapportering** | SQLi in detail, de ernst (CVSS) en het risico meten |
| 3 | **SDLC, testmethode en rapportering** | Security in elke fase, de testmethode (WSTG), shells en het rapport |
| 4 | **Dit bestand** | Eindquiz en snelle herkenning |

## 2. Zo leer je een kwetsbaarheid
Stel jezelf altijd **drie vragen**:
1. **Wat is het?** (in één zin)
2. **Hoe zie je het?** (wat typt of doet de aanvaller?)
3. **Hoe voorkom je het?** (wat doet de developer?)

- **Kort gezegd:** bijna elke aanval komt neer op hetzelfde. De app **vertrouwt te veel** op wat een gebruiker stuurt of laat de gebruiker te veel doen.
- **Eselsbrug:** *invoer is nooit te vertrouwen.*

## 3. De 11 kwetsbaarheden in 5 groepen
| Groep | Het probleem | Kwetsbaarheden | Hoofdbescherming |
|---|---|---|---|
| **A** | Invoer wordt uitgevoerd als code | SQLi, command injection, XSS | Invoer nooit als code behandelen (prepared statements, output encoding) |
| **B** | Bestanden en de server zelf | Path traversal, file upload, SSRF | Allow-list |
| **C** | Wie ben je en wat mag je? | Broken authentication, access control (IDOR) | Rate limiting, MFA, server-side controle |
| **D** | De gebruiker wordt misleid | CSRF, clickjacking | Anti-CSRF-token, SameSite, X-Frame-Options |
| **E** | Gevoelige info lekt | Information disclosure | Algemene foutmeldingen, geen secrets in code |

## 4. Eindquiz
Dek de antwoorden af en test jezelf.

### Aanvallen herkennen
- **Welke aanval laat JavaScript draaien in de browser van een ander?** XSS.
- **Welke aanval laat de ingelogde gebruiker ongemerkt een actie uitvoeren?** CSRF.
- **Welke invoer geeft alle producten in een winkelquery?** `' OR 1=1--`.
- **Wat is een IDOR?** Een id aanpassen om data van een ander te zien (horizontale privilege escalation).
- **Wat is een web shell?** Een geüpload script waarmee je commando's op de server uitvoert.
- **Waarom wordt een SSRF-request vertrouwd?** Het komt van de server zelf, dus van binnen het netwerk.
- **Welke drie voorwaarden heeft CSRF nodig?** Een relevante actie, een cookie-gebaseerde sessie en geen onvoorspelbare parameters.

### Beschermen
- **Welke bescherming werkt tegen SQLi?** Prepared statements, met een databaseaccount met zo weinig mogelijk rechten.
- **Hoe voorkom je clickjacking?** `X-Frame-Options` of CSP `frame-ancestors`, plus framebusting.
- **Waarom helpt HttpOnly tegen XSS?** Het script kan de sessiecookie niet lezen.
- **Helpt een anti-CSRF-token tegen clickjacking?** Nee, de gebruiker klikt zelf op de echte pagina.

### Methode en begrippen
- **Wat betekent SAST?** De code analyseren zonder de app te starten.
- **Wat betekent DAST?** De draaiende app testen zoals een aanvaller.
- **In welke SDLC-fase doe je threat modeling?** Definition & Design.
- **Wat is het verschil tussen een bind en een reverse shell?** Bind: het doelwit luistert. Reverse: de aanvaller luistert en het doelwit verbindt naar buiten.
- **Wat is het verschil tussen vulnerability, threat en exploit?** Zwakke plek, potentieel gevaar, en de techniek die de zwakke plek uitbuit.

### Ernst en rapport
- **Is CVSS een risicomaat?** Nee, enkel de ernst.
- **Welke formule hoort bij OWASP Risk Rating?** Risk = Likelihood x Impact.
- **Wat hoort in de executive summary?** Een samenvatting voor niet-technische lezers.
- **Wat is een proof of concept in een bevinding?** Het bewijs, met de stappen om het te reproduceren.
