# Standard di revisione

Regole di giudizio per chi rivede una modifica. Quelle meccaniche sono già nei test.

## Progressi di chi gioca già
I salvataggi (`conticini.v1`, in `js/archivio.js`) restano sul tablet tra una versione e l'altra. Ogni modifica a cosa si salva, a cosa si sblocca o a quanto costa sbloccarlo dice cosa succede a chi ha già giocato, e ha un test con un salvataggio della versione precedente. Esempio: con l'arrivo del ranch, `ranchDa` fa guadagnare i pezzi anche a chi aveva già dei cavalli.

## Ciò che si vede o si tocca
Una modifica al gioco, al ranch o alle scenette ha un test in `test/browser/`, provato in orizzontale e in verticale. Ogni animazione nuova ha una versione senza movimento per `prefers-reduced-motion`.

## Parole per la bambina
I testi sullo schermo sono frasi brevi in italiano semplice, che una bambina di 8 anni legge da sola. I nomi seguono `GLOSSARY.md`.
