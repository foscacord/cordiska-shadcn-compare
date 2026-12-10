---
name: Cordiska
version: alpha
description: Lo stile di Cordiska, ispirato al Macintosh del 1984. Bianco e nero, un blu pieno, bordi netti, nessun angolo tondo.
colors:
  primary: "#2c3eff"
  on-primary: "#ffffff"
  accent: "#c0e6ff"
  on-accent: "#000000"
  ink: "#000000"
  muted: "#4a4a4a"
  background: "#ffffff"
  surface: "#f8f8f8"
  chrome: "#c4c4c4"
  success: "#7fe39a"
  error: "#ff7468"
  warning: "#ffd84d"
typography:
  headline-md:
    fontFamily: Geist Pixel, Verdana, sans-serif
    fontSize: 22px
    fontWeight: 400
    lineHeight: 28px
  body-md:
    fontFamily: Inter Variable, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
  label-md:
    fontFamily: Inter Variable, system-ui, sans-serif
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
rounded:
  none: 0px
spacing:
  sm: 8px
  md: 16px
  lg: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.none}"
    padding: "{spacing.md}"
  card:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.none}"
    padding: "{spacing.md}"
---

## Overview

Una scrivania del 1984: finestre, bordi neri, niente sfumature. Si capisce cosa è cliccabile perché ha un bordo e un nome chiaro.

## Colors

Nero e bianco fanno quasi tutto. Il blu è l'azione principale, l'azzurro il passaggio del mouse. Verde, rosso e giallo dicono solo uno stato, sempre con un testo accanto.

## Typography

Geist Pixel nei titoli dà il carattere. Il testo corrente resta in Inter, per leggerlo senza fatica.

## Layout

Multipli di 8px. Un blocco, un compito.

## Elevation & Depth

Ombra piena e netta, spostata di 4px, nera: mai sfocata.

## Shapes

Tutto squadrato.

## Components

Bottone primario blu con testo bianco; secondario bianco con bordo nero. Scheda con bordo nero.

## Do's and Don'ts

- Sì: bordi netti, una sola azione blu per blocco.
- No: angoli tondi, sfumature, ombre sfocate, colore come unico segno.

## Token shadcn

Estensione per il visualizzatore: è il blocco che cambia i colori dell'anteprima.

```css
:root {
  --app-font: "Inter Variable", system-ui, sans-serif;
  --app-font-heading: "Geist Pixel", Verdana, sans-serif;
  --radius: 0rem;
  --card-radius: 0px;
  --button-radius: 0px;
  --button-weight: 600;
  --background: #ffffff;
  --foreground: #000000;
  --card: #ffffff;
  --card-foreground: #000000;
  --popover: #ffffff;
  --popover-foreground: #000000;
  --primary: #2c3eff;
  --primary-foreground: #ffffff;
  --secondary: #f8f8f8;
  --secondary-foreground: #000000;
  --muted: #f8f8f8;
  --muted-foreground: #4a4a4a;
  --accent: #c0e6ff;
  --accent-foreground: #000000;
  --border: #000000;
  --input: #000000;
  --ring: #2c3eff;
}
.dark {
  --background: #000000;
  --foreground: #ffffff;
  --card: #111111;
  --card-foreground: #ffffff;
  --popover: #111111;
  --popover-foreground: #ffffff;
  --primary: #2c3eff;
  --primary-foreground: #ffffff;
  --secondary: #1f1f1f;
  --secondary-foreground: #ffffff;
  --muted: #1f1f1f;
  --muted-foreground: #c4c4c4;
  --accent: #c0e6ff;
  --accent-foreground: #000000;
  --border: #ffffff;
  --input: #ffffff;
  --ring: #8ea0ff;
}
```
