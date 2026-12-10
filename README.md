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
2. Premi **Copia prompt** e incollalo nella tua AI (Claude Code, Cursor, Codex…), aperta in questa cartella.
3. Il codice appare a destra mentre l'AI scrive. **Problemi** raccoglie gli errori da rimandarle.

## Salvati

**Salva** (si accende con un link Figma valido) mette da parte in `saved/` il codice a destra e il link, con il nome del componente: puoi tenerlo o cambiarlo. Dal menu **Salvati** li riapri e segni se sono **Allineati** o **Da fare**. Riaprendo, il codice che avevi a schermo finisce in `saved/.backup/`.

In basso a destra nel riquadro **Codice** c'è **Schermo intero** (si esce con Esc).

## Design

Dal menu **Design** scegli il tema; **Carica .md** ne aggiunge uno tuo. Resta salvato in `designs/` e viene copiato in `DESIGN.md`, che l'AI legge.
Per cambiare i colori dell'anteprima, il file deve avere un blocco ```` ```css ```` con variabili shadcn in `:root` (e `.dark`): vedi `designs/repubblica.md` (formato Google Stitch; analisi didattica, non affiliata a Repubblica). I font si impostano con `--app-font` e `--app-font-heading`; la forma con `--card-radius`, `--button-radius`, `--button-transform`, `--button-weight`.

Il menu **Kit UI Figma** si modifica in `figma.config.json`.

## Per chi insegna

Il link del file Figma da mostrare all'apertura va in `figma.config.json`.

Il visualizzatore gira solo in locale (`npm run dev`): è il server di sviluppo che salva design e mockup.

Licenza MIT.
