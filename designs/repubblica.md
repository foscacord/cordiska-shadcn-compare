---
name: Repubblica (analisi didattica)
version: alpha
description: Stile editoriale osservato sulla home di repubblica.it il 10 dicembre 2026. Esercizio di corso, non ufficiale e non affiliato.
colors:
  primary: "#315b88"
  on-primary: "#ffffff"
  accent: "#f75b00"
  on-accent: "#000000"
  highlight: "#ffd244"
  ink: "#222222"
  muted: "#5a5a5a"
  background: "#ffffff"
  surface: "#e9e9e9"
  rule: "#cecece"
  masthead: "#42505f"
typography:
  headline-lg:
    fontFamily: Georgia, serif
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
  headline-md:
    fontFamily: Georgia, serif
    fontSize: 26px
    fontWeight: 500
    lineHeight: 30px
  headline-sm:
    fontFamily: Georgia, serif
    fontSize: 20px
    fontWeight: 500
    lineHeight: 24px
  body-md:
    fontFamily: Helvetica Neue, Helvetica, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
  label-md:
    fontFamily: Helvetica Neue, Helvetica, sans-serif
    fontSize: 13px
    fontWeight: 500
    lineHeight: 16px
rounded:
  sm: 4px
  md: 8px
  full: 9999px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.full}"
    padding: "{spacing.md}"
  badge-accent:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.sm}"
  banner-highlight:
    backgroundColor: "{colors.highlight}"
    textColor: "{colors.ink}"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  card-meta:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.muted}"
  masthead:
    backgroundColor: "{colors.masthead}"
    textColor: "{colors.on-primary}"
---

## Overview

Giornale: il contenuto comanda. Titoli con le grazie, tutto il resto in un senza grazie piccolo e compatto. Bianco, filetti sottili, pochissima decorazione.

## Colors

Il blu è l'azione (bottoni). L'arancio segnala sezioni e dirette: va usato su filetti e etichette, non come testo piccolo su bianco, perché non raggiunge il contrasto AA. Il giallo evidenzia, l'ardesia è la testata scura. Inchiostro per i titoli, grigio per le informazioni secondarie.

## Typography

I titoli sono in serif per dare autorevolezza e gerarchia. Interfaccia e metadati in sans, spesso in maiuscolo nelle etichette di sezione. I font originali (Eugenio) sono proprietari: qui si usano i ripieghi di sistema.

## Layout

Griglia a colonne separate da filetti, ritmo a multipli di 8px, densità alta.

## Elevation & Depth

Piatto: la separazione la fanno i filetti da 1px, non le ombre.

## Shapes

Raggio 8px sulle schede, 4px sulle etichette, pillola sui bottoni.

## Components

Scheda notizia: etichetta di sezione, titolo in serif, riga di metadati grigia. Sezione evidenziata: filetto arancio da 4px sotto il titolo.

## Do's and Don'ts

- Sì: un solo titolo grande per blocco, filetti al posto delle ombre.
- No: arancio come colore del testo corrente, gradienti, titoli in sans.
- No: usare il logo, il nome o i testi di Repubblica nel mockup.

## Token shadcn

Estensione per il visualizzatore: è il blocco che cambia i colori dell'anteprima. Il tema scuro è derivato, il sito non ne ha uno.

```css
:root {
  --app-font: "Helvetica Neue", Helvetica, Arial, sans-serif;
  --app-font-heading: Georgia, "Times New Roman", serif;
  --radius: 0.5rem;
  --background: #ffffff;
  --foreground: #222222;
  --card: #ffffff;
  --card-foreground: #222222;
  --popover: #ffffff;
  --popover-foreground: #222222;
  --primary: #315b88;
  --primary-foreground: #ffffff;
  --secondary: #e9e9e9;
  --secondary-foreground: #222222;
  --muted: #e9e9e9;
  --muted-foreground: #5a5a5a;
  --accent: #ffd244;
  --accent-foreground: #222222;
  --border: #cecece;
  --input: #cecece;
  --ring: #f75b00;
}
.dark {
  --background: #1b1b1b;
  --foreground: #ffffff;
  --card: #222222;
  --card-foreground: #ffffff;
  --popover: #222222;
  --popover-foreground: #ffffff;
  --primary: #e7f1ff;
  --primary-foreground: #222222;
  --secondary: #42505f;
  --secondary-foreground: #ffffff;
  --muted: #333333;
  --muted-foreground: #cecece;
  --accent: #ffd244;
  --accent-foreground: #222222;
  --border: #484646;
  --input: #484646;
  --ring: #f75b00;
}
```
