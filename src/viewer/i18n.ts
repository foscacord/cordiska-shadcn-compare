// Italian strings are the keys; en.json holds the English ones.
import en from "./en.json";

export type Lang = "it" | "en";
export type T = (text: string, values?: Record<string, string | number>) => string;

export const translator = (lang: Lang): T => (text, values = {}) =>
  Object.entries(values).reduce(
    (out, [key, value]) => out.replace(`{${key}}`, String(value)),
    lang === "en" ? (en as Record<string, string>)[text] ?? text : text,
  );

export const prompts: Record<Lang, (figmaUrl: string) => string> = {
  it: (url) => `Ricostruisci in codice questo frame Figma: ${url || "<incolla il link del frame>"}

1. Leggi AGENTS.md e DESIGN.md in questo progetto.
2. Scrivi il risultato in src/mockup/Mockup.tsx usando i componenti shadcn/ui (se ne manca uno: npx shadcn@latest add <nome>). Nella prima riga scrivi // name: <nome del frame o componente Figma>.
3. Controlla il visualizzatore aperto nel browser: a sinistra Figma, a destra il tuo codice. Correggi le differenze.`,
  en: (url) => `Rebuild this Figma frame as code: ${url || "<paste the frame link>"}

1. Read AGENTS.md and DESIGN.md in this project.
2. Write the result in src/mockup/Mockup.tsx with shadcn/ui components (if one is missing: npx shadcn@latest add <name>). First line: // name: <Figma frame or component name>.
3. Check the viewer open in the browser: Figma on the left, your code on the right. Fix the differences.`,
};
