---
title: Application Security — Kwetsbaarheden (SQLi, XSS, CSRF en meer)
course: Application Security
---
# Application Security — de kwetsbaarheden één voor één

Per kwetsbaarheid: **wat is het, impact, detectie, omzeilen van filters, bescherming.** Delen met "(aanvulling)" komen uit algemene kennis/PortSwigger en staan niet letterlijk in de slides.

## 1. SQL Injection (SQLi)
- **Wat**: je past de queries aan die de app naar de database stuurt. Je kan data zien die je niet mag zien, data wijzigen/verwijderen, de server in gevaar brengen of een DoS uitvoeren.
- **Impact**: ongeautoriseerde toegang tot gevoelige data (wachtwoorden, kaartgegevens, persoonsgegevens), reputatieschade, boetes, langdurige compromittering.
- **Detectie**: automatisch (sqlmap, Invicti, Burp Scanner) of manueel bij **elk ingangspunt** (URL, formulieren): een `'` sturen om fouten uit te lokken, Booleaanse condities zoals `OR 1=1`.
- **In-band** (resultaat via hetzelfde kanaal):
  - *Authenticatie omzeilen*: `... username = 'admin' --' AND password = ...` (het `--` maakt de rest commentaar).
  - *Verborgen data ophalen*: `class = '' OR 1=1 --' AND released = 1` toont ook niet-vrijgegeven records.
  - **UNION-based**: een tweede query eraan plakken: `... genre = '' UNION SELECT username, password FROM users --'`.
- **Blind SQLi** (de app toont geen resultaat, je let op het **gedrag**):
  - **Boolean-based**: stel een vraag die true/false geeft (bv. is het eerste teken van het wachtwoord een 'a'?) en kijk of de pagina anders reageert.
  - **Time-based**: laat de database wachten als het antwoord klopt (`SLEEP(5)`, `WAITFOR DELAY`).
- **Out-of-band**: data via een ander kanaal, DNS of HTTP-aanvragen (bv. `xp_dirtree` bij SQL Server) naar een domein van de aanvaller.
- **Bescherming (aanvulling)**: **prepared statements / parameterized queries**, input validatie, least-privilege databaseaccount, foutmeldingen niet tonen.

## 2. Command Injection (OS command injection)
- **Wat**: door slechte input-validatie voert de aanvaller **besturingssysteemcommando's** uit op de server ("shell injection").
- **Impact**: volledige overname van de applicatieserver, toegang tot gevoelige data, reputatieschade, boetes.
- **Detectie**: Burp Scanner, **Commix**, of manueel shell-tekens proberen zoals `&`, `|`, `;`, `>`.
- **Blind command injection**: de output komt niet terug in de response. Detecteer met **vertragende commando's** (`ping -c 10 127.0.0.1`), **output naar een bestand op de webserver** (`whoami > /var/www/static/whoami.txt`) of **out-of-band** (`nslookup mijndomein.net`).
- **Bescherming (aanvulling)**: geen shell-aanroepen met gebruikersinput, veilige API's gebruiken, whitelisting.

## 3. Directory (Path) Traversal
- **Wat**: toegang tot **willekeurige bestanden** op de webserver door slechte input-validatie en slechte bestandsrechten.
- **Impact**: lekken van broncode, configuratiebestanden, systeembestanden, gebruikersdata, private keys.
- **Detectie**: Burp Scanner, **dotdotpwn**, of manueel `../`, `../../`, `./../../` proberen.
- **Filters omzeilen**:
  - Genest: `....//` wordt `../`, `..././` wordt `../`.
  - URL-encoding: `%2e%2e%2f` = `../`; dubbel encoden: `%252e%252e%252f`.
  - Starten vanaf de verwachte basismap: `/var/www/images/../../../etc/passwd`.
  - Null byte + verwachte extensie: `../../../etc/passwd%00.png`.

## 4. Information Disclosure
- **Wat**: de site geeft **onbedoeld gevoelige info** vrij: data van andere gebruikers, commerciële info, technische details over de infrastructuur (startpunt voor aanvallen).
- **Voorbeelden**: mappen via `robots.txt` of directory listing, broncode via tijdelijke back-ups, tabel- en kolomnamen in **foutmeldingen**, hardcoded API keys en wachtwoorden in code, subtiele verschillen in gedrag ("Username not found" vs "Invalid password").
- **Impact**: wettelijke gevolgen (GDPR-boetes, rechtszaken), financieel verlies (IP-diefstal), reputatieschade, identiteitsdiefstal, phishing en social engineering.
- **Detectie**: geen "tunnelvisie" (info kan overal lekken). **Fuzzing** (onverwachte data), scanning tools, manueel (gevoelige data in URL's, foutmeldingen, directory listing, logging).

## 5. Authentication (en Authorization)
- **Authenticatie** = nagaan of iemand is wie hij zegt. **Autorisatie** = nagaan wat die persoon **mag** doen. (Niet verwarren!)
- 3 soorten factoren: **kennis** (wachtwoord), **bezit** (gsm, token), **inherentie** (biometrie). 2SV (two-step) is niet hetzelfde als 2FA (two-factor); MFA gaat over de factoren.
- **Broken authentication** = fouten in logica of code waardoor de authenticatie omzeild kan worden, of onvoldoende bescherming tegen brute force. Typische zwakke plekken:
  - **Brute force niet afgeremd**: geen rate limiting/CAPTCHA, slecht ontworpen rate limiters (alleen per request of per username, `X-Forwarded-For` te omzeilen), enkel de login beschermd maar niet de wijzig-endpoints, **account-lockout als DoS**.
  - **Wachtwoord-login**: **username enumeration** via verschillende foutmeldingen, subtiele verschillen (statuscode, lengte), **timing** (geldige user duurt langer), lockout als orakel.
  - **MFA**: geen rate limiting op de code-controle, voorspelbare codes, code lekt in de response, client-side vertrouwen (de browser beslist of 2FA nodig is), OTP-hergebruik, sessie-desynchronisatie bij multi-step.
  - **"Blijf ingelogd"**: voorspelbare cookies (zwakke hash of base64), hashes in cookies die offline gekraakt kunnen worden.
  - **Reset password**: onveilige of voorspelbare tokens (volgnummers), tokens die nooit vervallen, **Host header poisoning** (reset-link opgebouwd uit de Host header), wachtwoord wijzigen zonder het oude te vragen.
- **Impact**: volledige controle over de app, toegang tot interne infrastructuur, gevoelige data (voorbeeld: de Snowflake-breach).

## 6. Access Control
- Authenticatie (wie ben je) ≠ sessiebeheer (welke requests zijn van dezelfde gebruiker) ≠ **access control** (mag je dit doen?).
- **Verticale** access control: toegang tot functies beperken per **type gebruiker** (admin, HR, financieel, gewone gebruiker).
  - **Verticale privilege escalation**: een gewone gebruiker bereikt adminfunctionaliteit (bv. `/admin` is bereikbaar). Oorzaken: rol bewaard op een plek die de gebruiker kan aanpassen (hidden field, cookie, query-parameter zoals `?admin=true`), platform-misconfiguratie, verschillen in **URL-matching** (`/admin/deleteUser` vs `/ADMIN/DELETEUSER`).
- **Horizontale** access control: toegang tot resources beperken tot **specifieke gebruikers** (jouw transacties, hypotheken).
  - **Horizontale privilege escalation**: `myaccount?id=123` wijzigen in `id=456` en data van een ander zien. Dit is een **IDOR (Insecure Direct Object Reference)**.
- **Context-dependent** access control: afhankelijk van de **toestand/stap** (bv. winkelmandje mag niet meer gewijzigd worden na betaling).
- **Bescherming**: nooit enkel op obfuscatie vertrouwen, **standaard alles weigeren** (deny by default) tenzij publiek, **één applicatiebreed mechanisme**, developers moeten per resource de toegang declareren, grondig auditen en testen.

## 7. Cross-Site Scripting (XSS)
- **Wat**: kwaadaardige input (meestal JavaScript) komt in dynamische content die zonder controle naar een client gestuurd wordt. Het script draait in de browser van het slachtoffer, **in de context van zijn sessie**.
- **Wat wil een aanvaller?** Cookies (sessietokens → account overnemen), sessie-info, browserinfo/locatie, toetsaanslagen (wachtwoorden), webcam/micro.
- **Reflected XSS**: script zit in de request (bv. een link `?p=<script>alert('XSS!')</script>`) en wordt **meteen teruggekaatst** in de response. Niet opgeslagen. Slachtoffer moet op de kwaadaardige link klikken.
- **Stored XSS**: script wordt **opgeslagen in de database** en bij elke opvraging teruggegeven (persistent). Voorbeelden: reacties onder een blogpost, bijnamen in een chat.
- **Impact**: code-uitvoering aan clientzijde, acties in naam van het slachtoffer, datalek, privilege escalation.
- **Detectie**: Burp Scanner, **XSStrike**, manueel bij elke ingang (GET/POST-params, headers, cookies); elke waarde die van request naar response gaat is een mogelijke vector. Test met `<script>alert('XSS')</script>`.
- **Filters omzeilen**: genest (`<<scrscript>alert('1')</script>`), andere tags met events (`<img onload=...>`, `<img onmouseover=...>`), cheat sheets van PortSwigger/OWASP.
- **Bescherming (aanvulling)**: **output encoding/escaping**, input validatie, **Content Security Policy**, `HttpOnly` cookies.

## 8. File Upload Vulnerabilities
- **Wat**: een app laat uploads toe met onvoldoende validatie: geen controle op gevaarlijke extensies (.php, .phar, .jsp, .jspx), blind vertrouwen op de **Content-Type**-header.
- **Impact**: belangrijke bestanden overschrijven of wijzigen, of een **web shell** uploaden = totale compromittering.
- **Web shell**: kwaadaardig script in een taal die de server uitvoert (PHP, ASP.NET, ...), geeft commando-uitvoering (`<?php echo system($_GET['command']); ?>`). Geavanceerd: interactieve terminal in de browser.
- **Detectie**: Burp Scanner, **Fuxploider**, manueel verschillende onverwachte bestanden uploaden, filename, Content-Type, form-data en filepath (path traversal `../`) aanpassen via Burp Interceptor.
- **Bescherming (aanvulling)**: extensies en inhoud valideren met een **allowlist**, bestanden buiten de webroot en met willekeurige namen bewaren, geen uitvoerrechten op de uploadmap.

## 9. Server-Side Request Forgery (SSRF)
- **Wat**: de aanvaller zorgt dat de **server zelf** requests doet naar een ongewenste plek (bv. "haal een afbeelding op voor de thumbnail" met een eigen URL). De request komt **van binnen het netwerk**, dus de aanvaller bereikt interne endpoints die van buiten niet bereikbaar zijn.
- **Typische aanvallen**: `http://127.0.0.1/admin`, `file:///etc/passwd`, `http://169.254.169.254` (metadataservice van AWS-instances).
- **Tegen de server zelf**: `stockApi=http://localhost/admin`: de server haalt `/admin` op en toont het, want de request lijkt van een **vertrouwde locatie** te komen.
- **Verdediging omzeilen**:
  - *Blacklist* (127.0.0.1, localhost, /admin) omzeilen met een andere IP-notatie (`2130706433`, `017700000001`, `127.1`), een eigen domein dat naar 127.0.0.1 resolvet, encoding en hoofdletter-variatie.
  - *Whitelist* omzeilen via verschil tussen filter en parser: `https://expected-host:fakepassword@evil-host`, `https://evil-host#expected-host`, `https://expected-host.evil-host`.
  - **Open redirect**: deel 1 van de URL staat op een toegelaten domein dat doorverwijst naar een interne URL.
- **Blind / out-of-band SSRF**: de response komt niet terug, detectie met **OAST**-technieken.

## 10. Cross-Site Request Forgery (CSRF)
- **Wat**: de aanvaller dwingt een ingelogde gebruiker om **ongewenste acties** uit te voeren (e-mail wijzigen, wachtwoord wijzigen, geld overschrijven). Het gaat om **state-changing requests**, niet om data stelen (de aanvaller ziet de response niet).
- **Hoe**: slachtoffer is ingelogd (sessiecookie) → bezoekt attacker.com → die pagina stuurt een formulier/fetch naar victim.com → de **browser stuurt de cookie automatisch mee** → de server voert de actie uit.
- **3 voorwaarden**: (1) een **relevante actie**, (2) **cookie-gebaseerde sessies** als enige identificatie, (3) **geen onvoorspelbare parameters** in het request.
- **Levering**: via een GET-URL (`<img src="http://bank/transfer?amount=...">`) of een automatisch verzonden POST-formulier.
- **Bescherming**: **anti-CSRF tokens** (willekeurige waarde per state-wijzigend request, door de server gecontroleerd), **SameSite-cookies**, reCAPTCHA, **onvoorspelbare parameters** (huidig wachtwoord, pincode, OTP).
- **Testen**: state-wijzigende requests identificeren → onvoorspelbare parameters weghalen → HTML-pagina met formulier of `img` maken → openen in een browser waar je ingelogd bent → kijken of de actie gebeurde.

## 11. Clickjacking (UI redressing)
- **Wat**: je misleidt gebruikers om op iets te klikken dat ze niet bedoelen, met een **transparante iframe** over een lokpagina (zichtbare "Win!"-knop, onzichtbare "Pay"-knop van een andere site).
- **Constructie**: CSS met de doel-iframe bovenaan (`opacity: 0.00001; z-index: 2`) en de lokpagina eronder.
- **Verschil met CSRF**: lijkt erop, maar omdat de gebruiker de echte pagina laadt en zelf klikt, **omzeilt het anti-CSRF-tokens**.
- **Kwetsbaar** als de pagina zonder beperkingen in een frame kan geladen worden.
- **Bescherming**: **framebusting** (JavaScript: staat de site in het top-venster?), `X-Frame-Options`-header, **`frame-ancestors` in de Content-Security-Policy**; combineer ze (gelaagd).
- **Framebusting omzeilen**: iframe met `sandbox="allow-forms"` of `allow-scripts` zodat het script niet merkt dat het in een frame zit.

## Snelle herkenning (examenhulp)
| Kwetsbaarheid | Kernwoord | Typische bescherming |
|---|---|---|
| SQLi | query aanpassen | Prepared statements |
| Command injection | OS-commando's | Geen shell met input |
| Path traversal | `../` | Pad valideren, allowlist |
| Info disclosure | onbedoeld lekken | Generieke fouten, geen secrets in code |
| Broken authentication | brute force/logica | Rate limiting, MFA, veilige reset |
| Access control | IDOR, privilege escalation | Deny by default, server-side checks |
| XSS | script in browser | Output encoding, CSP |
| File upload | web shell | Allowlist, buiten webroot |
| SSRF | server doet request | Allowlist, geen interne toegang |
| CSRF | actie namens gebruiker | Anti-CSRF token, SameSite |
| Clickjacking | onzichtbare iframe | X-Frame-Options, CSP frame-ancestors |
