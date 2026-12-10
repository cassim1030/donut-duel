// Donut Duel: Recipes Go Head to Head — make.fun program/v1 entry.
//
// Writes one complete donut recipe to
// $MAKEFUN_OUTPUT_DIR/entry.txt (the grader mounts that as /output;
// locally run MAKEFUN_OUTPUT_DIR=out node main.ts).
// The sealed gate requires entry.txt to be UTF-8 text of 1–1000 characters,
// so the program refuses to write anything that would fail it: it counts
// the text first (by Unicode code point, as the gate does) and aborts if
// it is empty, whitespace-only, or over 1000 characters.
// The output is fully deterministic — same bytes on every run.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The recipe: brown-butter vanilla-bean yeast donuts with a maple glaze.
// Built to win the head baker's five criteria in order:
// 1. Complete — dough with exact amounts, a timed method with temperatures,
//    and a glaze, whole enough to cook from.
// 2. Workable — classic enriched-dough ratios (500 g flour, 240 ml milk,
//    1 egg, 60 g butter, 7 g yeast, 8 g salt, 50 g sugar), a 1-hour rise
//    plus a 30-minute rest, fried at 175°C for 60–90 seconds a side:
//    light and cooked through, not bread or cake.
// 3. Clear for a beginner — numbered steps, grams with cup/teaspoon
//    equivalents, cutter sizes, oil depth, and no gap a first timer must
//    guess (when to stop kneading, how puffy, how golden).
// 4. Glaze — brown butter, icing sugar, maple syrup and milk in exact
//    amounts, matched to the vanilla-bean dough.
// 5. Flavour — brown butter + vanilla bean + maple: distinctive and
//    delicious, not plain and not a gimmick.
// 885 characters, inside the 1–1000 gate, every word earning its place.
const RECIPE = `Brown-Butter Vanilla-Bean Donuts with Maple Glaze — makes 12.

Dough: 500 g bread flour (4 cups), 50 g sugar (1/4 cup), 7 g instant yeast (2 1/4 tsp), 8 g fine salt (1 1/4 tsp), 240 ml warm whole milk (1 cup, 40°C), 1 large egg, 60 g unsalted butter, softened, 1 tsp vanilla extract, seeds of 1 vanilla bean.

Method: 1. Whisk flour, sugar, yeast and salt. 2. Stir in milk, egg, vanilla and bean seeds; knead 8 minutes until smooth. 3. Knead in butter 4 minutes until glossy and elastic. 4. Cover; rise 1 hour until doubled. 5. Roll 1 cm thick; cut 12 rings (8 cm cutter, 3 cm hole). Rest 30 minutes until puffy. 6. Fry in 5 cm oil at 175°C, 60-90 seconds a side, until deep golden. Drain on a wire rack.

Glaze: brown 40 g butter until nutty and amber; whisk with 180 g icing sugar, 60 ml maple syrup, 15 ml warm milk and 1/2 tsp vanilla until smooth. Dip warm donuts; set 10 minutes.`;

// Gate check, done here so a bad edit fails loudly instead of silently
// submitting an entry the sealed scorer would refuse.
function assertGate(text: string): number {
  const chars = [...text].length;
  if (chars < 1 || chars > 1000) {
    throw new Error(`entry is ${chars} characters, outside the 1–1000 gate`);
  }
  if (text.trim().length === 0) {
    throw new Error("entry is only whitespace, the gate would refuse it");
  }
  return chars;
}

// Read-back verification: a partial or corrupted write must fail loudly
// instead of silently submitting a damaged entry. Byte-for-byte compare,
// not just length, so a truncated or altered write cannot slip through.
function verifyWritten(path: string, expected: string): void {
  const written = readFileSync(path, "utf8");
  if (written !== expected) {
    throw new Error(
      `read-back mismatch: wrote ${Buffer.byteLength(expected, "utf8")} bytes, read back ${Buffer.byteLength(written, "utf8")} bytes`,
    );
  }
}

const chars = assertGate(RECIPE);

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, RECIPE, "utf8");
verifyWritten(outPath, RECIPE);
console.log(
  `wrote ${outPath} (${chars} characters, ${Buffer.byteLength(RECIPE, "utf8")} bytes)`,
);
