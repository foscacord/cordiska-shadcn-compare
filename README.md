# Figma vs codice · by Cordiska

Visualizzatore a schermo intero per la masterclass: a sinistra il mockup Figma, a destra il tuo codice shadcn/ui in tempo reale.

## Avvio

Serve [Node.js](https://nodejs.org) 20.19 o più recente.

```
git clone https://github.com/foscacord/cordiska-shadcn-compare.git
cd cordiska-shadcn-compare
npm install
npm run dev
```

## Uso

1. In Figma: tasto destro sul frame → **Copy link to selection**. Incollalo a sinistra.
2. Premi **Genera** (si riaccende quando cambi link): il codice appare a destra. È la **fonte della verità**: se Figma dice altro, si adegua Figma.
3. **Problemi** raccoglie gli errori e le differenze da sistemare.
4. **Fai handoff** apre il codice e lo copia, pronto da mandare agli sviluppatori.

Usi un'altra AI (Cursor, Codex…)? Aprila in questa cartella e incollale questo, con il tuo link:

```
Ricostruisci in codice questo frame Figma: <link del frame>

1. Leggi AGENTS.md e DESIGN.md in questo progetto.
2. Scrivi il risultato in src/mockup/Mockup.tsx usando i componenti shadcn/ui (se ne manca uno: npx shadcn@latest add <nome>). Nella prima riga scrivi // name: <nome del frame o componente Figma>.
3. Controlla il visualizzatore aperto nel browser: a sinistra Figma, a destra il tuo codice. Correggi le differenze.
```

Il codice scritto così compare con **Mostra il codice che c'è già**.

## Per la tua AI

Incolla alla tua AI, aperta nella cartella del progetto: «Leggi il README, sezione Per la tua AI, e fai l'installazione».

Istruzioni per l'AI: esegui i passi in ordine, tutti dalla cartella che contiene `package.json` (mai dalla cartella utente). Fermati e chiedi alla persona solo dove è scritto.

1. Controlla `node --version`: serve 20.19 o più recente. Se manca, chiedi di installarlo da [nodejs.org](https://nodejs.org).
2. Se il progetto non c'è: `git clone https://github.com/foscacord/cordiska-shadcn-compare.git`, poi entra nella cartella.
3. `npm install`
4. `npx shadcn@latest add --all` aggiunge tutti i componenti. Non lanciare `shadcn init`: è già configurato. La libreria è **Radix UI** (se la chiede). Se chiede di sovrascrivere un file, rispondi no. Se non puoi rispondere (il comando si ferma a metà ma sembra riuscito), in Git Bash o su macOS lancia `yes n | npx shadcn@latest add --all`. Alla fine in `src/components/ui` devono esserci circa 60 file: se sono molti meno, non è finito.
5. `claude auth status`: se `loggedIn` è `false`, chiedi alla persona di lanciare `claude auth login` e di accedere dal browser. Non chiederle password o codici. Se `claude` non c'è, serve [Claude Code](https://claude.com/claude-code).
6. Plugin ponte: chiedi il permesso di scaricare lo zip dalle [release di figma-mcp-bridge](https://github.com/gethopp/figma-mcp-bridge/releases/latest) e scompattalo, senza cancellare poi la cartella; di' alla persona il percorso del `manifest.json`. L'importazione la fa la persona in Figma desktop: **Plugins → Development → Import plugin from manifest**, scegliendo il `manifest.json`.
7. `npm run dev`, poi apri l'indirizzo che stampa.

## Genera

Incolla il link di un frame (**Copy link to selection**) e premi **Genera**: la tua CLI [Claude Code](https://claude.com/claude-code) legge il frame, scrive il codice e sotto **Problemi** elenca dove Figma si discosta da shadcn/ui (non sono errori). Il file Figma non viene modificato. Consuma l'uso del tuo piano AI. La prima volta scarica con `npx` il server del plugin ponte (`@gethopp/figma-mcp-bridge`).

Sotto **Problemi**, **Sistema in Figma** apre una finestra: modifica direttamente il frame (consigliato per i componenti) oppure, con **Duplica prima**, lavora su una copia. L'AI può modificare, non cancellare né eseguire comandi; dove lavorare è un'istruzione, quindi controlla il file: Ctrl+Z annulla. Quando modifica il frame, sotto **Problemi** restano solo le differenze ancora aperte (lo dice l'AI dopo aver riletto il frame); quello che il plugin non sa fare resta a te.

Ogni volta: apri il file in Figma e avvia il plugin. Si collega da solo.

**Perché il plugin ponte e non [Figma CLI](https://github.com/silships/figma-cli):** Genera lascia alla tua AI solo leggere Figma e scrivere il mockup. Figma CLI si usa a comandi, quindi andrebbe permesso all'AI di eseguirne sul tuo computer.

L'AI può scrivere solo in `src/mockup/` e non può eseguire comandi (`server/claude-settings.json`). Il codice di prima resta in `saved/.backup/`.

## Salvati

**Salva** (si accende con un link Figma valido) mette da parte in `saved/` il codice a destra e il link, con il nome del componente: puoi tenerlo o cambiarlo. Dal menu **Salvati** li riapri e segni se sono **Allineati** o **Da fare**. Riaprendo, il codice che avevi a schermo finisce in `saved/.backup/`.

In basso a destra nel riquadro **Codice** c'è **Schermo intero** (si esce con Esc).

## Design

Dal menu **Design** scegli il tema; **Carica .md** ne aggiunge uno tuo. Resta salvato in `designs/` e viene copiato in `DESIGN.md`, che l'AI legge.
Per cambiare i colori dell'anteprima, il file deve avere un blocco ```` ```css ```` con variabili shadcn in `:root` (e `.dark`): vedi `designs/cordiska.md` (formato Google Stitch). I font si impostano con `--app-font` e `--app-font-heading`; la forma con `--card-radius`, `--button-radius`, `--button-transform`, `--button-weight`.

Il menu **Kit UI Figma** si modifica in `figma.config.json`.

## Per chi insegna

Il link del file Figma da mostrare all'apertura va in `figma.config.json`.

Il visualizzatore gira solo in locale (`npm run dev`): è il server di sviluppo che salva design e mockup.

Licenza MIT.
