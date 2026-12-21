# Conticini

Gioco di calcolo per una bambina di 8 anni, che lo usa come PWA sul tablet. Un push su `main` aggiorna il gioco sul suo tablet: la CI (`.github/workflows/pubblica.yml`) lancia i test e poi pubblica su GitHub Pages.

- Nomi e concetti del gioco: `GLOSSARY.md`. Codice e commenti sono in italiano. File e architettura: `README.md`.
- Node serve solo ai test e si usa via asdf (`.tool-versions`). `npm test` controlla le regole. `npm run test:browser` gioca davvero in Chromium (`test/browser/`, circa un minuto): lancialo quando cambi qualcosa che si vede o si tocca.
- Ogni file nuovo del gioco va in `index.html` e nella lista `FILE` di `sw.js`, altrimenti manca offline.
- Dopo un push, `scripts/online.sh` aspetta la CI e controlla il sito. Poi l'utente apre il gioco con internet, lo chiude e lo riapre.
- I disegni SVG di `js/ranch.js` e `js/cavalli.js` sono righe lunghissime: trova quella che serve con `grep -n` e leggi solo quella.
- Revisione: `CODING_STANDARDS.md`.
