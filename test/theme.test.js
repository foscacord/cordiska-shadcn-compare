import assert from "node:assert/strict";
import test from "node:test";
import { safeName, themeFromDesign } from "../server/theme.js";

test("keeps only variables from :root and .dark", () => {
  const css = themeFromDesign(
    "# X\n```css\n@import 'evil';\n:root { --primary: #000; --bg: url(http://x); color: red; }\n.dark { --primary: #fff; }\nbody { --a: 1; }\n```",
  );
  assert.match(css, /:root \{\n {2}--primary: #000;\n\}/);
  assert.match(css, /\.dark \{\n {2}--primary: #fff;/);
  assert.doesNotMatch(css, /url|import|body|color: red/);
});

test("design names cannot leave the designs folder", () => {
  assert.equal(safeName("../../Il Mio Design.md"), "il-mio-design");
  assert.equal(safeName("..."), "");
});
