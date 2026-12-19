// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Recipe: checks the recipes, sections, kinds of meals, difficulty, nutrition, saving and sounds.
// Run: node tests/test_recipes.js
"use strict";
const fs = require("fs"), path = require("path"), vm = require("vm");
const ctx = {}; vm.createContext(ctx);
for (const f of ["recipe_data.js", "recipes.js", "sounds.js"]) vm.runInContext(fs.readFileSync(path.join(__dirname, "..", "www", f), "utf8"), ctx, { filename: f });
const W = vm.runInContext("({ SOURCES, RECIPES, CATS, CAT_IDS, USER_CATS, LEVELS, LEVEL_IDS, TYPES, TYPE_IDS, OLD_WORDS, findRecipe, recipesIn, sourceOf, countIn, typesIn, typeOf, guessType, search, facts, ingredientsText, recipeSpeech, recipeCopy, stepSpeech, stepMinutes, nutritionLines, estimate, lineNutrition, newSave, fixSave, checkRecipe, saveFamily, deleteFamily, toggleFav, isFav, favoritesByType, markCooked, markViewed, progressLines, SK })", ctx);
let fails = 0, checks = 0;
function ok(c, m) { checks++; if (!c) { fails++; console.log("FAIL: " + m); } }
const s0 = W.newSave();
// Every recipe is complete and its source is known.
const ids = new Set();
for (const r of W.RECIPES) {
  ok(!ids.has(r.id), "unique id " + r.id); ids.add(r.id);
  ok(["old", "classic", "new"].includes(r.cat) && W.LEVELS[r.level], r.id + " section and level");
  ok(r.title && r.title.length < 120 && !/[<>]/.test(r.title), r.id + " title");
  ok(r.steps.length >= 1 && r.steps.every(x => x.length > 2), r.id + " steps");
  ok(r.cat === "old" || r.ingredients.length >= 1 || (r.cat === "classic" && r.steps.join(" ").length > 60), r.id + " ingredients");
  ok(W.SOURCES[r.src], r.id + " source");
  ok(W.TYPES[W.typeOf(r)], r.id + " kind of meal");
  ok(W.recipeSpeech(r).length > 30 && W.recipeCopy(r).includes(r.title), r.id + " speech and copy");
  const n = W.nutritionLines(r); ok(n.length >= 1, r.id + " nutrition lines");
  if (r.cat === "new") ok(r.nutrition && r.nutrition.Calories && /per serving/.test(n[0]), r.id + " has published nutrition facts");
  if (r.cat === "old") ok(/not available/.test(n[0]), r.id + " old recipes say why there are no facts");
  ok(!/[─-╿]/.test(r.ingredients.join("") + r.steps.join("")), r.id + " no table drawing characters");
}
// Sections, kinds of meals and difficulty
for (const c of ["old", "classic", "new"]) {
  ok(W.countIn(s0, c) >= 150, c + " has many recipes: " + W.countIn(s0, c));
  for (const l of W.LEVEL_IDS) ok(W.countIn(s0, c, l) >= 40, c + " has " + l + " recipes");
  for (const t of ["chicken", "fish", "beef", "pork", "vegetables", "desserts", "soups"]) ok(W.countIn(s0, c, null, t) >= 4, c + " has " + t + ": " + W.countIn(s0, c, null, t));
  const tl = W.typesIn(s0, c); ok(tl.reduce((a, t) => a + t.count, 0) === W.countIn(s0, c), c + " kinds add up");
}
ok(W.countIn(s0, "classic", null, "pork") >= 10 && W.countIn(s0, "new", null, "chicken") >= 30, "plenty of meat dishes");
ok(W.guessType({ title: "Roast Pork", ingredients: [], steps: ["Bake."] }) === "pork" && W.guessType({ title: "To Roast a Pig", ingredients: [], steps: ["x"] }) === "pork", "pork is found");
ok(W.guessType({ title: "Baked Bluefish", ingredients: [], steps: ["x"] }) === "fish" && W.guessType({ title: "Lemon Cream", ingredients: [], steps: ["x"] }) === "desserts", "fish and desserts are found");
// Nutrition estimates
const nb = W.estimate(["2 cups flour", "4 teaspoons baking powder", "1 teaspoon salt", "2 tablespoons butter", "¾ cup milk"]);
ok(nb && nb[0] > 900 && nb[0] < 1300, "biscuit estimate about 1100 calories: " + (nb && Math.round(nb[0])));
ok(W.estimate(["Sour apples", "Batter"]) === null, "no estimate without amounts");
const classicOk = W.recipesIn(s0, "classic").filter(r => /Estimated/.test(W.nutritionLines(r)[0])).length;
ok(classicOk >= W.countIn(s0, "classic") * 0.4, "many classic recipes get an estimate: " + classicOk);
ok(W.stepMinutes("Bake in a hot oven twelve to fifteen minutes.") === 12 && W.stepMinutes("Simmer for 1 hour.") === 60 && W.stepMinutes("Stir well.") === 0, "times in steps");
// Search
ok(W.search(s0, "chicken").length >= 40 && W.search(s0, "apple pie").length >= 1 && W.search(s0, "zzzz").length === 0, "search");
// Saving, favorites, family and my recipes
const s = W.newSave();
ok(W.checkRecipe({ title: "", steps: "x" }) && W.checkRecipe({ title: "Pie", steps: "" }) && !W.checkRecipe({ title: "Pie", steps: "Bake." }), "recipe check");
const f1 = W.saveFamily(s, { title: "Grandma's Apple Pie", from: "Grandma Rose", cat: "family", level: "medium", ingredients: "2 cups flour\n1 cup sugar\n6 apples", steps: "Make crust.\nAdd apples.\nBake 45 minutes." });
const m1 = W.saveFamily(s, { title: "My Taco Night", cat: "mine", level: "easy", ingredients: "1 pound ground beef", steps: "Brown the beef." });
ok(f1.id !== m1.id && W.countIn(s, "family") === 1 && W.countIn(s, "mine") === 1, "family and my recipes are separate");
ok(/Your own recipe/.test(W.recipeCopy(m1)), "my recipe source");
ok(W.typeOf(m1) === "beef" && W.typeOf(f1) === "desserts", "user recipes are sorted by kind: " + W.typeOf(m1) + ", " + W.typeOf(f1));
ok(/Estimated/.test(W.nutritionLines(f1)[0]), "user recipe nutrition estimate");
ok(W.stepMinutes(f1.steps[2]) === 45, "user step time");
W.saveFamily(s, { title: "Grandma's Apple Pie", cat: "family", level: "hard", steps: "Bake.", nutritionText: "300 calories a slice" }, f1.id);
ok(W.findRecipe(s, f1.id).level === "hard" && /300 calories/.test(W.nutritionLines(W.findRecipe(s, f1.id)).join(" ")), "edit a recipe and typed nutrition");
ok(W.toggleFav(s, f1.id) && W.isFav(s, f1.id) && W.toggleFav(s, "c5") && s.favorites.length === 2, "favorites");
ok(!W.toggleFav(s, "c5") && !W.isFav(s, "c5"), "remove a favorite");
W.toggleFav(s, "c5"); const fg = W.favoritesByType(s); ok(fg.length >= 1 && fg.reduce((n, g) => n + g.recipes.length, 0) === s.favorites.length && fg.every(g => W.TYPES[g.id]), "favorites grouped by kind");
W.toggleFav(s, "c5");
W.markCooked(s, f1.id); W.markCooked(s, f1.id); W.markViewed(s, "n3"); ok(s.cooked[f1.id] === 2, "cooked count");
ok(W.progressLines(s).length === W.CAT_IDS.length + 2, "progress lines");
const back = W.fixSave(JSON.parse(JSON.stringify(s)));
ok(back.family.length === 2 && back.favorites[0] === f1.id && back.cooked[f1.id] === 2, "saving keeps recipes, favorites and cooked");
ok(W.deleteFamily(s, f1.id) && !W.isFav(s, f1.id) && !s.cooked[f1.id], "delete removes favorites and cooked");
const bad = W.fixSave({ family: [{ title: "" }, { title: "A", id: "f1", steps: ["x"] }, { title: "B", id: "f1", steps: ["y"] }], favorites: ["nope"], cooked: { nope: 3 } });
ok(bad.family.length === 2 && bad.family[0].id !== bad.family[1].id && !bad.favorites.length && !Object.keys(bad.cooked).length, "broken save is repaired");
// Sounds: 24-bit, 48 kHz, stereo
for (const name of W.SK.SOUND_NAMES) { const v = new DataView(W.SK.wavBytes(W.SK.makeSound(name)).buffer); ok(v.getUint16(22, true) === 2 && v.getUint32(24, true) === 48000 && v.getUint16(34, true) === 24, name + " sound format"); }
console.log(fails ? fails + " of " + checks + " checks failed" : "All " + checks + " checks passed");
process.exit(fails ? 1 : 0);
