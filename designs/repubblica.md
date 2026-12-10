---
name: Repubblica (analisi didattica)
version: alpha
description: Stile editoriale osservato sulla home e sulla pagina abbonamenti di repubblica.it il 10 dicembre 2026. Esercizio di corso, non ufficiale e non affiliato.
colors:
  primary: "#f7cc46"
  on-primary: "#2b303a"
  link: "#315b88"
  on-link: "#ffffff"
  accent: "#f75b00"
  on-accent: "#000000"
  highlight: "#ffd244"
  primary-border: "#c99f1d"
  ink: "#222222"
  muted: "#5a5a5a"
  background: "#ffffff"
  surface: "#e9e9e9"
  rule: "#cecece"
  masthead: "#42505f"
typography:
  headline-lg:
    fontFamily: Libre Bodoni, Georgia, serif
    fontSize: 32px
    fontWeight: 500
    lineHeight: 38px
  headline-md:
    fontFamily: Libre Bodoni, Georgia, serif
    fontSize: 26px
    fontWeight: 500
    lineHeight: 30px
  headline-sm:
    fontFamily: Libre Bodoni, Georgia, serif
    fontSize: 20px
    fontWeight: 500
    lineHeight: 24px
  body-md:
    fontFamily: Figtree, Helvetica Neue, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 18px
  label-md:
    fontFamily: Figtree, Helvetica Neue, sans-serif
    fontSize: 13px
    fontWeight: 700
    lineHeight: 16px
rounded:
  sm: 4px
  md: 6px
  lg: 8px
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
  button-masthead:
    backgroundColor: "{colors.link}"
    textColor: "{colors.on-link}"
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
    textColor: "{colors.on-link}"
---

## Overview

Giornale: il contenuto comanda. Titoli con le grazie, tutto il resto in un senza grazie piccolo e compatto. Bianco, filetti sottili, pochissima decorazione.

## Colors

Il giallo con testo scuro è l'invito ad abbonarsi, la CTA principale (con bordo ocra). Il blu è il bottone squadrato in testata. L'arancio segnala sezioni e dirette: va usato su filetti e etichette, non come testo piccolo su bianco, perché non raggiunge il contrasto AA. L'ardesia è la testata scura. Inchiostro per i titoli, grigio per le informazioni secondarie.

## Typography

I titoli sono in serif per dare autorevolezza e gerarchia. Interfaccia e metadati in sans, spesso in maiuscolo nelle etichette di sezione. I font originali (Eugenio Serif ed Eugenio Sans) sono proprietari: qui Libre Bodoni e Figtree, liberi e somiglianti, non identici.

## Layout

Griglia a colonne separate da filetti, ritmo a multipli di 8px, densità alta.

## Elevation & Depth

Piatto: la separazione la fanno i filetti da 1px, non le ombre.

## Shapes

Pillola sulle CTA, 6px sulle schede, 8px sulle immagini, 4px sulle etichette. CTA ed etichette in maiuscolo, grassetto.

## Components

Scheda notizia: etichetta di sezione, titolo in serif, riga di metadati grigia. Sezione evidenziata: filetto arancio da 4px sotto il titolo.

## Do's and Don'ts

- Sì: un solo titolo grande per blocco, filetti al posto delle ombre.
- Sì: una sola CTA gialla per blocco.
- No: arancio come colore del testo corrente, gradienti, titoli in sans.
- No: usare il logo, il nome o i testi di Repubblica nel mockup.

## Token shadcn

Estensione per il visualizzatore: è il blocco che cambia i colori dell'anteprima. Il tema scuro è derivato, il sito non ne ha uno.

```css
:root {
  --app-font: "Figtree Variable", "Helvetica Neue", Arial, sans-serif;
  --app-font-heading: "Libre Bodoni", Georgia, serif;
  --radius: 0.5rem;
  --card-radius: 6px;
  --button-radius: 100px;
  --button-transform: uppercase;
  --button-weight: 700;
  --background: #ffffff;
  --foreground: #222222;
  --card: #ffffff;
  --card-foreground: #222222;
  --popover: #ffffff;
  --popover-foreground: #222222;
  --primary: #f7cc46;
  --primary-foreground: #2b303a;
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
  --primary: #f7cc46;
  --primary-foreground: #2b303a;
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
