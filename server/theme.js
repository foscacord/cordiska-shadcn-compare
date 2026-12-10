// Turns the ```css block of a DESIGN.md into shadcn theme variables.
// Only `--name: value;` pairs inside :root and .dark survive: no imports, no urls, no rules.
export function themeFromDesign(markdown) {
  const css = [...markdown.matchAll(/```css\s*\n([\s\S]*?)```/g)].map((m) => m[1]).join("\n");
  const blocks = [];
  for (const [, selector, body] of css.matchAll(/(:root|\.dark)\s*\{([^{}]*)\}/g)) {
    const vars = [...body.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;{}\\]+);/gi)]
      .filter(([, , value]) => !/url\(|@|</i.test(value))
      .map(([, name, value]) => `  ${name}: ${value.trim()};`);
    if (vars.length) blocks.push(`${selector} {\n${vars.join("\n")}\n}`);
  }
  return `/* Generated from DESIGN.md. Do not edit by hand. */\n${blocks.join("\n")}\n`;
}

export function safeName(name) {
  return String(name)
    .replace(/\.md$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
