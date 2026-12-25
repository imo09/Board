# [board] - regole per chi lavora su questo repository

1. **Prima di ogni sessione**: leggi `README.md`. Dice come si aggiungono app e skill e come funziona giano.
2. **giano non si tocca a mano**: `giano.apk` e `giano.json` li riscrive il repository `imo09/giano` a ogni sua versione. Non modificarli qui.
3. **Promemoria per l'autore**: una versione nuova di giano arriva qui solo dopo un passo a mano, che una sessione non può fare. Quando una revisione di [board] riguarda giano, o quando giano ha una versione nuova da pubblicare, ricordaglielo così:
    - github.com/imo09/giano, "Releases", "Draft a new release";
    - "Choose a tag": l'etichetta nuova (per esempio `v0.4.1`), "Create new tag on publish", Target `main`;
    - titolo "giano v0.4.1", poi "Publish release".
4. **Controllo**: circa 5 minuti dopo, `giano.json` in `main` deve avere il numero nuovo. Se non c'è, guarda il passo "Copia su board" nel lavoro automatico di giano: di solito è il segreto `BOARD_TOKEN`.
5. **Testi**: italiano, mai lineetta lunga né punto mediano, virgola decimale.
6. **Fine sessione**: aggiorna `README.md` se cambiano file, categorie o comportamento.
