# Istruzioni per l'AI

Obiettivo: ricreare un frame Figma in codice, identico.

- Scrivi in `src/mockup/Mockup.tsx` (puoi aggiungere file in `src/mockup/`).
- Prima riga di `Mockup.tsx`: `// name: <nome del frame o componente Figma>`. È il nome proposto al salvataggio.
- Usa i componenti shadcn/ui in `src/components/ui`. Se manca: `npx shadcn@latest add <nome>`. Non riscriverli a mano.
- Se il frame si discosta da shadcn/ui, segui shadcn e dillo; copia Figma solo se lo studente lo chiede.
- Segui `DESIGN.md` (è il design scelto nel menu del visualizzatore). Colori solo tramite token.
- Non toccare `src/viewer/`, `server/`, `saved/`, `src/design-theme.css` (è generato).
- Testi e dati: solo quelli presenti nel frame, non inventarne.
- Alla fine controlla il visualizzatore: «Problemi: 0», larghezze 375 / 768 / pieno, chiaro e scuro.

## Installazione

Se ti chiedono di installare il progetto, segui «Per la tua AI» nel README, passo per passo.
