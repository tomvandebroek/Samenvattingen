# Samenvattingen v2

Persoonlijke studiesamenvattingen-site: vakken als mappen, zoeken, leesweergave met inhoudsopgave, oefenquiz (AI of eigen examenpool), flashcards, AI-tutor, voortgang per samenvatting.

## Architectuur
- `public/` – statische front-end (geen build-stap).
- `netlify/functions/api.mjs` – backend: wachtwoord-login (cookie), opslag in **Netlify Blobs**, Gemini-proxy.
- Samenvattingen staan dus niet meer in GitHub Gists en er staan geen tokens meer in je browser.

## Instellen op Netlify (eenmalig)
1. Netlify → **Add new project → Import an existing project → GitHub** → kies de repo `Samenvattingen` en de branch `v2` (of `main` na het mergen).
   Build settings worden automatisch uit `netlify.toml` gelezen (publish `public`, functions `netlify/functions`).
2. **Project configuration → Environment variables**, voeg toe:
   - `APP_PASSWORD` – het wachtwoord om in te loggen (verplicht)
   - `SESSION_SECRET` – een lange willekeurige tekst (aanbevolen)
   - `GEMINI_API_KEY` – gratis key van https://aistudio.google.com/app/apikey (voor quiz, flashcards, tutor)
   - `GEMINI_MODEL` – optioneel, standaard `gemini-2.5-flash`
3. **Deploy** opnieuw na het toevoegen van de variabelen.
4. Open de site, log in, klik **Importeer Gists** en plak één keer een GitHub-token met `gist`-scope (wordt niet bewaard). Daarna kan je dat token verwijderen.

## Lokaal testen
`npm i -g netlify-cli && npm install && netlify dev` (variabelen in een lokale `.env`, niet committen).

## Formaten
Markdown, platte tekst, JSON (`title`, `category`, `summary`, optioneel `examPool`) en JS-object met HTML – net als in de oude versie. Een `examPool` (`standard`/`hard`/`essay`, met `chapter`, `options`+`correctIndex`, `blanks`, `answer`) geeft een oefenexamen met punten.
