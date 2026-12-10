// Italian strings are the keys; en.json holds the English ones.
import en from "./en.json";

export type Lang = "it" | "en";
export type T = (text: string, values?: Record<string, string | number>) => string;

export const translator = (lang: Lang): T => (text, values = {}) =>
  Object.entries(values).reduce(
    (out, [key, value]) => out.replace(`{${key}}`, String(value)),
    lang === "en" ? (en as Record<string, string>)[text] ?? text : text,
  );
