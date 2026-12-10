# Cordiska (Mac 1984)

Squadrato, bordi neri, un solo blu.

## Regole

- Raggi a zero, bordi neri, ombre piene senza sfocatura (`shadow-[4px_4px_0_var(--foreground)]`).
- Il blu è per l'azione principale; l'azzurro ghiaccio per le evidenze.
- Colori solo tramite i token, mai valori esadecimali nei componenti.

## Token

```css
:root {
  --radius: 0rem;
  --background: #ffffff;
  --foreground: #000000;
  --card: #ffffff;
  --card-foreground: #000000;
  --popover: #ffffff;
  --popover-foreground: #000000;
  --primary: #2c3eff;
  --primary-foreground: #ffffff;
  --secondary: #c4c4c4;
  --secondary-foreground: #000000;
  --muted: #f8f8f8;
  --muted-foreground: #5a5a63;
  --accent: #c0e6ff;
  --accent-foreground: #000000;
  --border: #000000;
  --input: #000000;
  --ring: #2c3eff;
}
.dark {
  --background: #000000;
  --foreground: #ffffff;
  --card: #141414;
  --card-foreground: #ffffff;
  --popover: #141414;
  --popover-foreground: #ffffff;
  --primary: #c0e6ff;
  --primary-foreground: #000000;
  --secondary: #3a3a3a;
  --secondary-foreground: #ffffff;
  --muted: #222222;
  --muted-foreground: #c4c4c4;
  --accent: #00258b;
  --accent-foreground: #ffffff;
  --border: #ffffff;
  --input: #ffffff;
  --ring: #c0e6ff;
}
```
