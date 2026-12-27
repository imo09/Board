# [board] - tutte le app e le skill nautargo in un posto solo

Versione 1.8. Indirizzo: board.nautargo.com. Sul telefono si installa come "[board]".

## File

Tutti i file stanno nella radice del repository, senza cartelle: così si caricano anche da telefono.

1. `index.html`: la pagina, con app e skill divise per categoria e le loro descrizioni.
2. `board.js`: come si comporta la pagina (riquadro, interruttore, impostazioni, condivisione, avviso di nuova versione, lettura delle skill). Non serve toccarlo per aggiungere app o skill.
3. Skill: un solo file `.skill` per skill (`itinerario-integrato.skill`, `lente.skill`, `schemi-studio-da-scansioni.skill`, `scheda-gioco.skill`). È uno zip nel formato delle skill di Claude: una cartella con `SKILL.md` e i file collegati (il kit dell'itinerario; scheda CCNL e festività di lente). La pagina legge `SKILL.md` da dentro il file; lo stesso file si scarica e si carica su Claude.
4. `manifest.webmanifest`: nome, icona e scorciatoie per installarla.
5. `sw.js`: la tiene sul telefono, così si apre anche senza rete, e avvisa quando ha scaricato una versione nuova.
6. `board-180.png`, `board-192.png`, `board-512.png`, `board-maskable-512.png`: icona di [board]. `sero.png`, `sestante.png`, `folio.png`, `lare.png`, `teca.png`: icone delle app per la pressione lunga. `nembo.png`, `kit.png`, `plico.png`, `hora.png`, `iris.png`, `zeno.png`, `meridian.png`, `romana.png`, `nodo.png`, `wine.png`, `bis.png`, `eng.png`: icone delle app nella pagina, prese dai loro repository. `eng.png` è il marchio provvisorio dell'app: quando eng avrà la sua icona basta sostituire il file.
7. `giano.apk` e `giano.json`: l'app giano per Android, da scaricare e installare, e il suo numero di versione. Li riscrive da solo il repository di giano a ogni versione nuova: non si toccano a mano.
8. `CNAME`: l'indirizzo board.nautargo.com.
9. `tema.js`: applica il tema (automatico, chiaro o scuro) prima che la pagina si disegni. Se cambi `--carta` in `index.html`, cambia anche i due colori in cima a questo file.
10. `.nojekyll`: file vuoto che impedisce a GitHub di trasformare i `.md` in pagine. Senza, le skill non si aprono.

## Come si usa

1. **Categorie**: app e skill stanno in sezioni, una per categoria, nell'ordine scritto in `index.html`: Partire preparati (sero, nembo, kit; skill itinerario-integrato), Soldi e casa (sestante, lare, romana; skill lente), Note e letture (folio, teca, plico, nodo; skill schemi-studio-da-scansioni), Studio e benessere (wine, eng, bis), Produttività (hora, iris, zeno, meridian), Laboratorio (game, fabbrica, giano; skill scheda-gioco): ciò che è in costruzione o serve a costruire. Ogni categoria sta in un riquadro tenue con angoli stondati: prima le icone delle app, poi le skill.
2. **Telefono, tablet, computer**: sul telefono una colonna; da 760 px di larghezza le categorie si affiancano in due colonne, da 1180 px in tre, da 1600 px in quattro. Il riquadro dei dettagli compare sopra la pagina, che dietro resta ferma: niente si sposta quando si apre o si chiude.
3. **Interruttore "Al tocco"**: due posizioni, Dettagli (predefinita) e Apri. Resta ricordato sul dispositivo; chi aveva acceso il vecchio "Apri al primo tocco" si ritrova su Apri. Si usa anche da tastiera con la barra spaziatrice. Vale per le app: le skill aprono sempre i dettagli.
4. **Al tocco: Dettagli**: un tocco su un'app apre il riquadro con categoria, indirizzo, descrizione e "Come funziona". Secondo tocco sulla stessa icona, oppure tasto Apri: si apre l'app.
5. **Al tocco: Apri**: un tocco apre subito l'app. I dettagli restano a portata con la pressione lunga (clic destro sul computer).
6. **Tocco su una skill**: sintesi, indice e tempo di lettura. "Leggi tutto" (o secondo tocco) la mostra intera; "Copia testo" copia il file `.md` completo; "Scarica .skill" salva il file completo, pronto da caricare su Claude.
7. **Condividi**: icona nell'intestazione del riquadro, a sinistra della X. Per un'app condivide nome, descrizione breve e indirizzo dell'app (per esempio `https://sero.nautargo.com/`). Per una skill prova a condividere il file `.md`; se il telefono non lo accetta, condivide titolo, sintesi e link a [board]. Usa il foglio di condivisione del telefono; dove non c'è copia negli appunti e mostra "Copiato". Nessun dato passa da server.
8. **Nuova versione**: quando [board] ha scaricato una versione diversa di `index.html`, `tema.js`, `board.js` o del manifest, sotto la barra compare "Aggiornata. Tocca per ricaricare". Non ricarica da sola; se la chiudi, torna alla novità successiva. Al primo avvio non compare mai.
9. **Android con Chrome**: se l'app è installata si apre l'app, se no il sito nel browser.
10. **iPhone**: si apre la versione nel browser; il riquadro lo ricorda.
11. **App da scaricare**: giano non ha un indirizzo, è un file APK solo per Android. Il tocco apre sempre i dettagli, anche con l'interruttore su Apri; il tasto dice "Scarica giano" e sotto il nome compaiono "solo Android" e la versione, letta da `giano.json`. File e versione si prendono sempre dalla rete, mai dalla copia salvata: senza rete la versione non compare.
12. **Riquadro già aperto**: `board.nautargo.com/?dettagli=giano` apre [board] con il riquadro di giano. È l'indirizzo che giano apre con "Cerca una versione nuova", aggiungendo `&installata=0.3.2`: il riquadro dice allora se quella è l'ultima versione o se qui ce n'è una più nuova. Vale per ogni app: `?dettagli=` più il suo `data-id`.
13. **Lingua**: italiano se il telefono è in italiano, altrimenti inglese (testi nei `data-en`).
14. **Impostazioni**: l'ingranaggio in alto a destra apre la scelta del tema: Automatico (predefinito, segue il dispositivo anche a pagina aperta), Chiaro o Scuro. Resta ricordata sul dispositivo. Si chiude toccando fuori, di nuovo l'ingranaggio, o con Esc.

## Aggiungere un'app

1. In `index.html`, sezione APP E SKILL, scegli la categoria (`<section class="categoria">`) e copia un blocco `<li>...</li>` dentro la sua `<ul class="griglia">`.
2. Se la categoria non c'è ancora: copia un blocco `<section class="sezione categoria">...</section>` intero dove vuoi che compaia, cambia il titolo nell'`<h2>` e il testo inglese in `data-en`, e lascia dentro solo la nuova app. Una categoria senza app non si scrive.
3. Cambia `data-id` (nome breve, solo lettere minuscole), indirizzo (`href`), icona e nome. L'icona può essere un SVG scritto nel blocco o un PNG 192 × 192 nella radice (`<img src="nome.png">`), a tutto quadrato: gli angoli li arrotonda la pagina.
4. Nel `<template class="info">` scrivi descrizione e punti di "Come funziona", con il testo inglese in `data-en`.
5. Se l'app è un file da scaricare: metti il file nella radice, scrivi il suo nome in `href`, aggiungi `download` e, in `data-sotto` e `data-sotto-en`, la riga che compare sotto il nome (per esempio "solo Android"). Se accanto al file c'è un `.json` con `{"versione": "0.3.2"}`, scrivi il suo nome in `data-versione`: la pagina aggiunge il numero alla riga.
6. Se la vuoi anche nella pressione lunga sull'icona di [board]: una riga in `shortcuts` nel manifest, con `/?apri=nome` e un'icona PNG 192 × 192 nella radice. Chrome per Android ne mostra al massimo tre.

## Aggiungere una skill

1. Prepara la skill come per Claude: una cartella `nome-skill/` con `SKILL.md` (in cima `name` e `description` tra due righe `---`) e gli eventuali altri file.
2. Comprimila in un solo file `nome-skill.skill` nella radice, con `SKILL.md` salvato senza compressione così la pagina lo legge su ogni telefono: `zip -0 nome-skill.skill nome-skill/SKILL.md && zip -r nome-skill.skill nome-skill -x nome-skill/SKILL.md`. Un `.skill` fatto da Claude funziona lo stesso sui browser recenti.
3. In `index.html`, sezione APP E SKILL, copia un blocco `<li>...</li>` nella `<ul class="elenco">` della categoria giusta (se la categoria non ha ancora skill, aggiungi l'elenco sotto la griglia, come in "Partire preparati"). Cambia `data-id`, `data-skill` (il file `.skill`), nome e sintesi. Per una skill fatta di un solo testo basta `data-md` con un file `.md`.
4. L'indice nel riquadro si costruisce da solo con i titoli `##` di `SKILL.md`.
5. `data-esempio` aggiunge l'etichetta "esempio" a una skill di prova.

Dopo ogni modifica carica su GitHub i file cambiati. Chi ha [board] aperta vede l'avviso "Aggiornata. Tocca per ricaricare"; altrimenti la trova aggiornata dall'apertura successiva. Perché compaia l'avviso non serve cambiare il nome della cache in `sw.js` (`board-9`): basta che cambi uno dei quattro file.

## giano si aggiorna da solo

0. L'etichetta si mette a mano su github.com/imo09/giano: "Releases", "Draft a new release", etichetta nuova su `main`, "Publish release". È l'unico passo non automatico.
1. Nel repository di giano, un'etichetta `v...` costruisce l'APK firmato, crea la Release e copia qui `giano.apk` e `giano.json`, con un commit su `main`.
2. Per scrivere qui usa il segreto `BOARD_TOKEN` del repository di giano: un token di GitHub limitato a questo repository, con permesso Contents in lettura e scrittura. Se scade, la copia si ferma finché non lo rinnovi; la Release di giano si crea lo stesso.
3. Dentro giano, "Cerca una versione nuova" apre `board.nautargo.com/?dettagli=giano&installata=` seguito dalla versione installata.

## Pubblicazione (una volta sola)

1. **Repository**: su GitHub (account `imo09`) crea il repository `board`, pubblico.
2. **File**: carica nella radice tutto il contenuto dello zip.
3. **`.nojekyll`**: controlla che ci sia nel repository. Se il caricamento l'ha saltato (succede ai file che iniziano con il punto): Add file > Create new file, nome `.nojekyll`, contenuto vuoto, Commit.
4. **Pages**: Settings > Pages > Source "Deploy from a branch", branch `main`, cartella `/ (root)`, Save.
5. **DNS Aruba**: nel pannello DNS di nautargo.com aggiungi un record CNAME con nome `board` e valore `imo09.github.io`.
6. **Dominio**: in Settings > Pages il campo Custom domain mostra `board.nautargo.com`. Quando il controllo è verde, spunta "Enforce HTTPS".
7. **Installazione**: apri board.nautargo.com con Chrome sul telefono, menu a tre punti, "Installa app". Su iPhone: Safari, Condividi, "Aggiungi alla schermata Home".
