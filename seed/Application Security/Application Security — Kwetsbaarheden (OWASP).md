---
title: Application Security — Kwetsbaarheden (SQLi, XSS, CSRF en meer)
course: Application Security
---
# Application Security — de kwetsbaarheden één voor één

**Zo lees je dit:** elke kwetsbaarheid heeft dezelfde opbouw. Eerst **wat het is** in één zin, dan een **voorbeeld**, dan **hoe je het herkent en test**, dan **hoe je het voorkomt** en een **mini-quiz**. Jargon staat erin, maar steeds met uitleg bij de eerste keer.

- **Kort gezegd:** bijna alle aanvallen komen op hetzelfde neer. De app **vertrouwt te veel** op wat een gebruiker stuurt, of laat de gebruiker te veel doen.
- **Eselsbrug:** *invoer is nooit te vertrouwen.* Alles wat van buiten komt (formulier, URL, cookie, header, bestand) moet gecontroleerd worden.
- **Woordenlijst voor onderweg:** een **payload** is de aanvalscode die je meestuurt. **Fuzzing** is veel willekeurige of onverwachte invoer sturen om te zien wat er stukgaat. Een **header** is extra info die bij een webrequest hoort (bv. `Host`, `Cookie`). **Burp Suite** is de tool waarmee je requests onderschept en aanpast. **OAST** (out-of-band testing) betekent dat de server zelf een bericht naar jouw eigen server stuurt als bewijs dat je aanval werkt.

## Overzicht: 11 kwetsbaarheden in 5 groepen
Onthoud eerst de **groepen**. Daarna past elke kwetsbaarheid vanzelf op zijn plaats.

| Groep | Het probleem | Kwetsbaarheden |
|---|---|---|
| **A** | Invoer wordt uitgevoerd als code | A1 SQL Injection (SQLi), A2 Command Injection, A3 Cross-Site Scripting (XSS) |
| **B** | Bestanden en de server zelf | B1 Directory (Path) Traversal, B2 File Upload, B3 SSRF (Server-Side Request Forgery) |
| **C** | Wie ben je en wat mag je? | C1 Authentication (inloggen), C2 Access Control (rechten) |
| **D** | De gebruiker wordt misleid | D1 CSRF (Cross-Site Request Forgery), D2 Clickjacking (UI redressing) |
| **E** | Gevoelige info lekt | E1 Information Disclosure |
## A1. SQL Injection (SQLi)
- **Hoort bij groep A:** Invoer wordt uitgevoerd als code.- **Kort gezegd:** de aanvaller typt **SQL-code** in een invoerveld. De database voert die code uit alsof ze van de developer komt. (SQL is de taal waarmee je met een database praat.)
- **Voorbeeld:** de app bouwt deze query: `... WHERE category = '` + jouw invoer + `' AND released = 1`.
  - Je typt `Gifts'--`. Het `--` maakt de rest **commentaar**. De check `released = 1` valt weg en je ziet ook producten die nog niet vrijgegeven zijn.
  - Je typt `' OR 1=1--`. `1=1` is altijd waar, dus je krijgt **alle** producten.
  - Bij een login typ je als gebruikersnaam `administrator'--`. De wachtwoordcheck wordt commentaar en je bent binnen.
- **Impact:** je leest gevoelige data (wachtwoorden, kaartgegevens, persoonsgegevens), je wijzigt of verwijdert data, of je neemt de server over. Gevolg: reputatieschade, boetes, langdurige schade.
- **Herkennen:** test **elk ingangspunt** (URL-parameters, formulieren, cookies, headers) met drie proeven:
  1. Een enkele quote `'`. Komt er een fout of een ander antwoord?
  2. Een altijd-ware en een altijd-valse voorwaarde: `OR 1=1` tegenover `OR 1=2`. Verschillen de antwoorden, dan verandert je invoer de query.
  3. Een **tijdsvertraging**: laat de database wachten (`SLEEP(5)`) en kijk of het antwoord trager komt.
- **Tools:** Burp Scanner, **sqlmap** (automatisch SQLi zoeken), Invicti.
- **Let op:** een databasefout alleen is **geen bewijs** van SQLi. Het bewijst enkel dat je invoer de database bereikt (dat is information disclosure). Rapporteer wat je **bewezen** hebt.
- **Tip:** voorkom het met **prepared statements** (parameterized queries): de query staat vast en de invoer wordt apart doorgegeven als data. Daarnaast: een databaseaccount met zo weinig mogelijk rechten (**least privilege**) en geen foutmeldingen tonen.
- **Verdieping:** UNION, blind en out-of-band SQLi staan stap voor stap in "Aanvullingen: SQLi, CVSS en rapportering".

**Test jezelf**
- **Welke invoer geeft alle producten?** `' OR 1=1--`, want 1=1 is altijd waar.
- **Is een uitgebreide databasefout al SQLi?** Nee, het is information disclosure.
- **Wat is de beste bescherming?** Prepared statements.

## A2. Command Injection
- **Hoort bij groep A:** Invoer wordt uitgevoerd als code.- **Kort gezegd:** de aanvaller laat de server **besturingssysteemcommando's** uitvoeren via een invoerveld. Het wordt ook "shell injection" genoemd.
- **Voorbeeld:** een site laat je een host "pingen". Je typt `127.0.0.1; whoami`. De server doet de ping en voert daarna ook `whoami` uit (dat toont de gebruiker waaronder de server draait).
- **Impact:** de aanvaller neemt de hele server over.
- **Herkennen:** probeer **shell-tekens**: `&`, `|`, `;`, `>`. Tools: Burp Scanner, **Commix**.
- **Blind command injection:** de output komt niet terug op de pagina. Detecteer het toch met:
  - een **vertragend commando** (`ping -c 10 127.0.0.1`, de pagina laadt 10 seconden trager),
  - **output naar een bestand** op de webserver (`whoami > /var/www/static/whoami.txt`) en dat bestand openen,
  - **out-of-band**: `nslookup mijndomein.net` en kijken of je eigen server een DNS-vraag ontvangt.
- **Tip:** roep nooit een shell op met gebruikersinvoer. Gebruik veilige functies van je programmeertaal en een **whitelist** (lijst van toegelaten waarden).

**Test jezelf**
- **Hoe test je blind command injection?** Met een vertragend commando, een bestand of een out-of-band oproep.

## A3. Cross-Site Scripting (XSS)
- **Hoort bij groep A:** Invoer wordt uitgevoerd als code.- **Kort gezegd:** de aanvaller laat **JavaScript** draaien in de browser van een **ander**, in de sessie van dat slachtoffer.
- **Wat wil hij?** Je **cookies** (sessietoken, dus je account), je toetsaanslagen (wachtwoorden), je locatie of acties in jouw naam.
- **Twee soorten:**
  - **Reflected:** het script zit in de **link** en komt meteen terug in de pagina. Het wordt niet opgeslagen. Het slachtoffer moet op de link klikken. Voorbeeld: `?p=<script>alert('XSS')</script>`.
  - **Stored:** het script wordt **opgeslagen** (database) en bij **elke bezoeker** uitgevoerd. Voorbeeld: een reactie onder een blogpost of een bijnaam in een chat.
- **Impact:** acties in naam van het slachtoffer, gelekte data, privilege escalation (meer rechten krijgen dan je hoort te hebben).
- **Herkennen:** test elke waarde die van het request naar de response gaat (GET/POST-parameters, headers, cookies) met `<script>alert('XSS')</script>`. Tools: Burp Scanner, **XSStrike**.
- **Als de site filtert:** genest (`<<scrscript>alert('1')</script>`), andere tags met events (`<img onmouseover=...>`) en de cheat sheets van PortSwigger en OWASP.
- **Tip:** **output encoding** (tekens als `<` onschadelijk maken), een **Content Security Policy (CSP)** (header die zegt welke scripts mogen draaien) en **HttpOnly-cookies** (JavaScript kan ze niet lezen).

**Test jezelf**
- **Reflected of stored: een reactie in een gastenboek?** Stored.
- **Waarom helpt HttpOnly?** Het script kan de sessiecookie niet lezen.

## B1. Directory (Path) Traversal
- **Hoort bij groep B:** Bestanden en de server zelf.- **Kort gezegd:** de aanvaller leest **bestanden die hij niet mag zien**, door in de mappenstructuur omhoog te klimmen.
- **Voorbeeld:** `image?file=photo.png` wordt `image?file=../../../etc/passwd`. Elke `../` is **één map omhoog**. (`/etc/passwd` is een bestand met gebruikers op een Linux-server.)
- **Impact:** je leest broncode, configuratiebestanden, gebruikersdata of private keys.
- **Herkennen:** probeer `../`, `../../`, `./../../`. Tools: Burp Scanner, **dotdotpwn**.
- **Als de site `../` blokkeert, probeer je:**
  - **Genest:** `....//` wordt na het filter `../`.
  - **URL-encoding:** `%2e%2e%2f` is `../`. **Dubbel** encoden: `%252e%252e%252f`.
  - **Beginnen met de verwachte map:** `/var/www/images/../../../etc/passwd`.
  - **Null byte:** `../../../etc/passwd%00.png` (de server stopt bij `%00`, de check ziet `.png`).
- **Tip:** valideer het pad, gebruik een **allow-list** (lijst van toegelaten bestanden) en geef de webserver zo weinig leesrechten mogelijk.

**Test jezelf**
- **Wat betekent `../`?** Eén map omhoog.
- **Wat is `%2e%2e%2f`?** `../` in URL-encoding.

## B2. File Upload
- **Hoort bij groep B:** Bestanden en de server zelf.- **Kort gezegd:** de site laat een **gevaarlijk bestand** uploaden, bv. een `.php`-bestand.
- **Web shell:** een script op de server waarmee je commando's uitvoert, bv. `<?php echo system($_GET['command']); ?>`. Wie het bestand kan openen, bestuurt de server. (Geavanceerd: een terminal in de browser.)
- **Fouten van de site:** geen controle op gevaarlijke extensies (`.php`, `.phar`, `.jsp`, `.jspx`) en blind vertrouwen op de **Content-Type**-header, want die kan de aanvaller zelf aanpassen.
- **Impact:** belangrijke bestanden overschrijven, of een web shell = totale overname.
- **Herkennen:** upload verschillende onverwachte bestanden en pas in Burp de filename, Content-Type, form-data en het pad (`../`) aan. Tool: **Fuxploider**.
- **Tip:** extensies **én** inhoud controleren met een **allow-list**, bestanden **buiten de webroot** bewaren met een willekeurige naam, en geen uitvoerrechten in de uploadmap.

**Test jezelf**
- **Wat is een web shell?** Een geüpload script waarmee je commando's op de server uitvoert.

## B3. SSRF (Server-Side Request Forgery)
- **Hoort bij groep B:** Bestanden en de server zelf.- **Kort gezegd:** de aanvaller laat de **server zelf** een request doen naar een plek waar hij zelf niet bij kan.
- **Voorbeeld:** een site haalt een afbeelding op via een URL (thumbnail). Je geeft `http://localhost/admin`. De server haalt `/admin` op en toont het, want het request komt **van binnen** en lijkt dus betrouwbaar.
- **Bekende doelen:** `http://127.0.0.1/admin`, `file:///etc/passwd` en `http://169.254.169.254` (de metadataservice van AWS-servers).
- **Als de site een blacklist gebruikt** (127.0.0.1, localhost, /admin blokkeren): gebruik een andere IP-notatie (`2130706433`, `017700000001`, `127.1`), een eigen domein dat naar 127.0.0.1 wijst, encoding of hoofdletters.
- **Als de site een whitelist gebruikt** (enkel bepaalde hosts): `https://expected-host:fakepassword@evil-host`, `https://evil-host#expected-host` of `https://expected-host.evil-host`. Of een **open redirect**: een toegelaten domein dat doorverwijst naar een interne URL.
- **Blind SSRF:** het antwoord komt niet terug. Detecteer het met OAST.
- **Tip:** een **allow-list** van toegelaten bestemmingen en geen toegang tot interne systemen.

**Test jezelf**
- **Waarom werkt `localhost/admin` via de server wel?** De server zit al in het interne netwerk en wordt vertrouwd.

## C1. Authentication (inloggen)
- **Hoort bij groep C:** Wie ben je en wat mag je?.- **Kort gezegd:** **authenticatie** = wie ben jij? **Autorisatie** = wat mag jij? Niet verwarren.
- **Drie soorten factoren:** **kennis** (wachtwoord), **bezit** (gsm, token), **inherentie** (vingerafdruk). **MFA** (multi-factor authentication) betekent: meerdere factoren samen. **2SV** (two-step verification) is niet hetzelfde als **2FA**: bij 2SV mogen beide stappen dezelfde factor zijn (bv. twee keer iets wat je weet).
- **Broken authentication:** fouten in de logica of code waardoor de inlog **omzeild** kan worden, of waardoor brute force niet afgeremd wordt. (**Brute force** = alle mogelijkheden proberen.)
- **Typische fouten:**
  - **Brute force niet afgeremd:** geen **rate limiting** (maximum aantal pogingen in een tijd) of CAPTCHA (test of je geen robot bent). Een slechte limiet is te omzeilen, bv. met een `X-Forwarded-For`-header. Een **lockout** kan zelf misbruikt worden als DoS (de aanvaller blokkeert andermans account).
  - **Username enumeration:** je ziet aan een ander antwoord (melding, statuscode, lengte) of een andere **tijd** dat een gebruikersnaam bestaat.
  - **MFA zwak:** geen limiet op het aantal pogingen voor de code, voorspelbare codes, de code lekt in het antwoord, of de **browser** beslist of 2FA nodig is.
  - **"Blijf ingelogd":** een voorspelbare cookie (bv. enkel base64 of een zwakke hash) die je offline kan kraken.
  - **Wachtwoord resetten:** voorspelbare tokens (volgnummers), tokens die nooit vervallen, een resetlink die uit de **Host-header** wordt opgebouwd (**Host header poisoning**), of het wachtwoord wijzigen zonder het oude te vragen.
- **Impact:** volledige controle over de app en toegang tot interne systemen en gevoelige data (voorbeeld: de Snowflake-breach).
- **Tip:** rate limiting, altijd dezelfde foutmelding, sterke MFA en onvoorspelbare tokens die vervallen.

**Test jezelf**
- **Wat is het verschil tussen authenticatie en autorisatie?** Wie ben je tegenover wat mag je.
- **Wat is username enumeration?** Uit verschillen in het antwoord afleiden welke gebruikersnamen bestaan.

## C2. Access Control (rechten)
- **Hoort bij groep C:** Wie ben je en wat mag je?.- **Kort gezegd:** de app controleert niet goed **wat jij mag doen**. Drie dingen uit elkaar houden: **authenticatie** (wie ben je), **sessiebeheer** (welke requests horen bij dezelfde gebruiker) en **access control** (mag je dit?).
- **Twee soorten:**
  - **Verticaal:** een gewone gebruiker doet iets van een **admin**. Voorbeeld: je opent `/admin` en het werkt. Oorzaken: de rol staat in een veld of cookie die jij kan aanpassen (`?admin=true`), een verkeerde configuratie, of verschillen in hoe URL's vergeleken worden (`/admin/deleteUser` tegenover `/ADMIN/DELETEUSER`).
  - **Horizontaal:** je ziet de gegevens van **een andere gebruiker**. Voorbeeld: `myaccount?id=123` wijzig je in `id=456`. Dit heet een **IDOR** (Insecure Direct Object Reference).
- **Context-dependent:** het hangt van de stap af. Je mag je winkelmandje niet meer wijzigen na de betaling.
- **Tip:** **deny by default** (alles weigeren, tenzij het publiek is), de controle altijd **op de server**, één mechanisme voor de hele app en niet enkel vertrouwen op het verbergen van links.

**Test jezelf**
- **Wat is een IDOR?** Een id in de URL aanpassen om data van een ander te zien.
- **Verticaal of horizontaal: een leerling opent de lerarenpagina?** Verticaal.

## D1. CSRF (Cross-Site Request Forgery)
- **Hoort bij groep D:** De gebruiker wordt misleid.- **Kort gezegd:** de aanvaller laat jou, **ingelogd**, ongemerkt een **actie** uitvoeren (e-mail of wachtwoord wijzigen, geld overschrijven). Het gaat om acties die iets **wijzigen**. De aanvaller ziet het antwoord niet en steelt dus geen data.
- **Zo werkt het:** je bent ingelogd op bank.be. Je bezoekt evil.com. Die pagina stuurt een verborgen formulier naar bank.be. Je **browser stuurt je cookie automatisch mee**, dus de bank voert het uit.
- **Levering:** via een GET-link (`<img src="http://bank/transfer?amount=...">`) of een automatisch verzonden POST-formulier.
- **3 voorwaarden:** een **relevante actie**, een sessie die **enkel op een cookie** steunt, en **geen onvoorspelbare parameters** (bv. geen huidig wachtwoord nodig).
- **Testen:** zoek requests die iets wijzigen, haal onvoorspelbare parameters weg, maak een HTML-pagina met een formulier, open die terwijl je ingelogd bent en kijk of de actie gebeurt.
- **Tip:** **anti-CSRF-token** (een willekeurige waarde per request, door de server gecontroleerd), **SameSite-cookies** (cookie wordt niet meegestuurd vanaf een andere site), reCAPTCHA en onvoorspelbare parameters (huidig wachtwoord, pincode, OTP).

**Test jezelf**
- **Wat is het verschil met XSS?** XSS draait code in de browser van het slachtoffer. CSRF laat het slachtoffer een request sturen, de aanvaller leest niets.

## D2. Clickjacking (UI redressing)
- **Hoort bij groep D:** De gebruiker wordt misleid.- **Kort gezegd:** je klikt op iets, maar je klikt in werkelijkheid op iets **onzichtbaars**.
- **Voorbeeld:** een lokpagina met een knop "Win een prijs". Erover ligt een **onzichtbare iframe** van de bank met de knop "Betaal". (Een iframe is een pagina in een pagina.) Technisch: `opacity: 0.00001; z-index: 2`.
- **Verschil met CSRF:** de gebruiker laadt de echte pagina en klikt zelf, dus anti-CSRF-tokens helpen **niet**.
- **Kwetsbaar** als de pagina zonder beperking in een frame geladen kan worden.
- **Tip:** de header `X-Frame-Options` of `frame-ancestors` in de **CSP** (de pagina mag niet in een frame), plus **framebusting** (een script dat nagaat of de site in het hoogste venster staat). Combineer ze.
- **Framebusting omzeilen:** een iframe met `sandbox="allow-forms"` of `allow-scripts`, zodat het script niet merkt dat het in een frame zit.

**Test jezelf**
- **Helpt een anti-CSRF-token tegen clickjacking?** Nee, de gebruiker klikt zelf op de echte pagina.

## E1. Information Disclosure
- **Hoort bij groep E:** Gevoelige info lekt.- **Kort gezegd:** de site **lekt gevoelige info** zonder dat het de bedoeling is.
- **Voorbeelden:**
  - **Foutmeldingen** met tabel- en kolomnamen.
  - `robots.txt` of **directory listing** (een lijst van alle bestanden in een map) die mappen verraadt.
  - Tijdelijke **back-upbestanden** met broncode.
  - **Hardcoded** API-sleutels of wachtwoorden in de code.
  - "Username not found" tegenover "Invalid password". Zo weet je welke gebruikers bestaan.
- **Impact:** GDPR-boetes en rechtszaken, gestolen ideeën, reputatieschade, identiteitsdiefstal en een startpunt voor phishing of andere aanvallen.
- **Herkennen:** geen **tunnelvisie**, info kan overal lekken. Gebruik fuzzing, scanners en kijk manueel naar URL's, foutmeldingen, logging en directory listing.
- **Tip:** toon **algemene foutmeldingen**, zet geen secrets in code en schakel directory listing uit.

**Test jezelf**
- **Noem twee voorbeelden van information disclosure.** Een foutmelding met tabelnamen en een API-sleutel in de code.

## Snelle herkenning (examenhulp)
| Als je dit ziet... | ...is het | Groep | Bescherming |
|---|---|---|---|
| `' OR 1=1--` in een veld | SQL injection | A | Prepared statements |
| `; whoami` in een veld | Command injection | A | Geen shell met invoer |
| `<script>` in een veld | XSS | A | Output encoding, CSP |
| `../../etc/passwd` | Path traversal | B | Pad valideren, allow-list |
| `.php` geüpload | File upload / web shell | B | Allow-list, buiten webroot |
| Server haalt een URL op | SSRF | B | Allow-list |
| Andere melding bij fout wachtwoord | Broken authentication | C | Rate limiting, altijd dezelfde melding |
| `id=123` wordt `id=456` | IDOR (access control) | C | Server-side controle, deny by default |
| Actie via een link van een andere site | CSRF | D | Anti-CSRF-token, SameSite |
| Onzichtbare iframe | Clickjacking | D | X-Frame-Options, CSP |
| Foutmelding met tabelnamen | Information disclosure | E | Algemene foutmeldingen |
