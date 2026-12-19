// SPDX-License-Identifier: AGPL-3.0-or-later
// Sona Recipe: sections, difficulty, search, saving, family recipes and the
// words the app speaks. Shared by the Linux, phone, Windows and web app.
// Copyright (C) 2026 Carol and Josh (jhdrummer3).
"use strict";
var VERSION = "1.2.0";

var CATS = {
  old: { name: "Old recipes", key: "1", about: "Recipes from 1824, as Mary Randolph wrote them in The Virginia Housewife. They use old words and measures." },
  classic: { name: "Classic recipes", key: "2", about: "Classic recipes from Fannie Farmer's Boston Cooking-School Cook Book, 1910, with measured ingredients." },
  new: { name: "New recipes", key: "3", about: "Modern, heart-healthy recipes from the National Heart, Lung, and Blood Institute, with times and servings." },
  family: { name: "Family recipes", key: "4", about: "Recipes handed down in your family. Add them with Add a recipe." },
  mine: { name: "My recipes", key: "5", about: "Your own recipes. Add them with Add a recipe." },
  remedies: { name: "Home remedies", key: "6", about: "Traditional home remedies for mild stomach bugs, nausea, headaches, colds, sleep and more. They are not a substitute for a doctor. Each remedy has safety notes and says when to get medical help. Ask your health care provider before using herbs if you take medicine, are pregnant or breastfeeding, or for children, and never give honey to babies under one year old." },
  drinks: { name: "Drinks and beverages", key: "7", about: "Smoothies and shakes, teas, coffee and cocoa, lemonades and juices, punches and mocktails, mixed drinks with alcohol for adults 21 and over, and infused waters, plus the drinks from the old, classic and new recipes." }
};
var CAT_IDS = ["old", "classic", "new", "family", "mine", "remedies", "drinks"];
// Home remedies and drinks have their own kinds instead of kinds of meals.
var CAT_KINDS = {
  remedies: { stomach: "Stomach bugs", nausea: "Nausea and upset stomach", headache: "Headaches", cold: "Colds, coughs and sore throats", sleep: "Sleep and stress", skin: "Skin, burns and itching", other: "Other herbal remedies" },
  drinks: { smoothies: "Smoothies and shakes", teas: "Teas", coffee: "Coffee and cocoa", lemonade: "Lemonades and juices", mocktails: "Punches and mocktails", mixed: "Mixed drinks with alcohol (21 and over)", waters: "Infused waters and spritzers", other: "Other drinks" }
};
if (typeof EXTRA !== "undefined") for (const r of EXTRA) RECIPES.push(r);
function drinkKind(r) {
  if (r.kind && CAT_KINDS.drinks[r.kind]) return r.kind;
  const t = r.title.toLowerCase(), all = t + " " + r.ingredients.join(" ").toLowerCase();
  if (/\b(rum|vodka|gin|tequila|whiskey|whisky|bourbon|brandy|wine|beer|liqueur|sherry|claret|champagne)\b/.test(all)) return "mixed";
  if (/smoothie|shake|lassi|frapp/.test(t)) return "smoothies";
  if (/\btea\b|chai/.test(t)) return "teas";
  if (/coffee|cocoa|chocolate|mocha|latte/.test(t)) return "coffee";
  if (/lemonade|limeade|juice|cider|agua/.test(t)) return "lemonade";
  if (/punch|cooler|mocktail|shrub|fizz/.test(t)) return "mocktails";
  if (/water|spritzer|infused/.test(t)) return "waters";
  return "other";
}
function kindOf(r, cat) {
  if (cat === "remedies") return CAT_KINDS.remedies[r.kind] ? r.kind : "other";
  if (cat === "drinks") return drinkKind(r);
  return typeOf(r);
}
function kindsFor(cat) { return CAT_KINDS[cat] || TYPES; }
var USER_CATS = ["family", "mine"];

// ---- Kinds of meals -----------------------------------------------------------------------
var TYPES = {
  chicken: "Chicken and turkey", fish: "Fish and seafood", beef: "Beef", pork: "Pork", lamb: "Lamb and other meats",
  vegetables: "Vegetables and vegetarian", soups: "Soups and stews", salads: "Salads", grains: "Pasta, rice and beans",
  breakfast: "Eggs and breakfast", breads: "Breads, biscuits and muffins", desserts: "Desserts and sweets",
  drinks: "Drinks", sauces: "Sauces, dressings and dips", snacks: "Snacks", remedies: "Home remedies"
};
var TYPE_IDS = ["chicken", "fish", "beef", "pork", "lamb", "vegetables", "soups", "salads", "grains", "breakfast", "breads", "desserts", "drinks", "sauces", "snacks", "remedies"];
var HINTS = { Poultry: "chicken", Seafood: "fish", Beef: "beef", Pork: "pork", Lamb_Goat: "lamb", Soups: "soups", Beverages: "drinks", Snacks: "snacks", Desserts: "desserts", Breakfast: "breakfast", DressingsSauces: "sauces", Breads: "breads", Salads: "salads", Vegetables: "vegetables" };
function has(re, text) { return re.test(text); }
// Guess the kind of meal from the title first, then the ingredients.
function guessType(r) {
  if (r.cat === "remedies") return "remedies";
  if (r.cat === "drinks") return "drinks";
  if (r.hintFirst && HINTS[r.hint]) {
    const h = HINTS[r.hint], tt = r.title.toLowerCase();
    // The chapter decides, except for a few clear titles.
    if (h === "vegetables" && /\b(soup|salad)\b/.test(tt)) return /soup/.test(tt) ? "soups" : "salads";
    return h;
  }
  const t = r.title.toLowerCase(), ing = (r.ingredients.join(" ") + " " + (r.ingredients.length ? "" : r.steps.slice(0, 3).join(" "))).toLowerCase();
  if (has(/\b(soup|stew|chowder|bisque|gumbo|chili|broth|bouillon|consomm|potage|pottage|purée of|puree of|gaspacho|gazpacho)/, t)) return "soups";
  if (has(/\b(pickles?|pickling|pickled|vinegar|catsup|ketchup|chutney)\b/, t)) return "sauces";
  if (has(/\bcream$|\bcreams$|\bflummery|\bcurds\b|\bsago\b|\bpears$|\bpeaches$/, t) && !has(/\b(soup|chicken|fish|potato|celery|cauliflower)\b/, t)) return "desserts";
  if (has(/\b(cake|cakes|pie|pies|tart|cookie|cookies|pudding|custard|ice cream|sherbet|sorbet|frosting|icing|fudge|candy|candies|caramel|brownie|gingerbread|jumbles|macaroon|meringue|charlotte|blanc-mange|blancmange|trifle|cobbler|crisp|crumble|parfait|mousse|souffl[eé] .*(chocolate|lemon|fruit)|doughnut|wafer|kisses|taffy|bon-bons|preserves|jelly|jam|marmalade|compote|sweet|dessert|sundae|frozen|cream puffs|eclairs|shortcake|sponge|filling|tarts?|frapp[eé]|tapioca|caramels?|preserves?|bonbons|nougat|marshmallows?|sherbet)\b/, t) && !has(/\b(chicken|fish|meat|beef|pork|ham|veal|lamb|tomato jelly|aspic|cornbread|corn bread|potato)\b/, t)) return "desserts";
  if (has(/\b(lemonade|cocoa|chocolate drink|coffee|tea\b|smoothie|shake|punch|spritzer|cooler|juice|milk drink|egg-?nog|beverage|latte|cider|water)\b/, t) && !has(/\b(cake|bread|pudding|cookie)\b/, t)) return "drinks";
  if (has(/\b(sauce|dressing|dip|salsa|gravy|butter\b|mayonnaise|vinaigrette|marinade|seasoning|rub|catsup|ketchup|relish|pesto|hummus|spread|syrup)\b/, t)) return "sauces";
  if (has(/\bsalad\b/, t)) return "salads";
  if (has(/\b(bread|biscuit|biscuits|muffin|muffins|rolls?|buns?|scones?|loaf|toast|crackers|rusk|popovers?|sally lunn|johnny cake|corn ?bread|pone|griddle|pancakes?|waffles?|flapjacks|fritters|crumpets|arepas?|tortillas?)\b/, t) && !has(/\b(chicken|fish|beef|pork|ham|veal|sausage)\b/, t)) return /pancake|waffle|griddle|flapjack|toast/.test(t) ? "breakfast" : "breads";
  const all = t + " " + ing;
  if (has(/\b(chicken|turkey|fowls?|duck|goose|hen|poultry|capon|pullet|partridge|guinea)/, t)) return "chicken";
  if (has(/(fish|\bsalmon|\btuna|\bcod\b|\bhaddock|halibut|shad|trout|bass|catfish|tilapia|mackerel|herring|shrimp|crab|lobster|oyster|clam|scallop|mussel|sardine|anchovy|seafood|swordfish|flounder|sole|perch|pollock|smelt|sturgeon|rock ?fish|carp|cat ?fish|turbot|whiting|sea bass)/, t)) return "fish";
  if (has(/\b(pork|ham|hams|bacon|sausages?|chop suey|spare ?ribs?|chorizo|salt pork|pig|pigs|shoat|chine|souse|griskin)\b/, t)) return "pork";
  if (has(/\b(beef|steak|hamburg|burger|meat ?loaf|meatballs?|brisket|corned|pot roast|roast beef|veal)\b/, t)) return "beef";
  if (has(/\b(lamb|mutton|goat|venison|bison|rabbit)\b/, t)) return "lamb";
  if (r.hint && HINTS[r.hint]) return HINTS[r.hint];
  if (has(/\b(egg|eggs|omelet|omelette|frittata|quiche|strata|oatmeal|porridge|granola|cereal|hash|breakfast|mush|grits)\b/, t)) return "breakfast";
  if (has(/\b(macaroni|spaghetti|vermicelli|vermecelli|noodles?|pasta|rice|risotto|beans|lentils?|chickpeas?|quinoa|barley|couscous|polenta|grains?|farro|lasagna)\b/, t)) return "grains";
  if (has(/\b(chicken|turkey)\b/, ing)) return "chicken";
  if (has(/\b(fish|salmon|tuna|cod|shrimp|tilapia|crab)\b/, ing)) return "fish";
  if (has(/\b(ground beef|beef|steak|veal)\b/, ing)) return "beef";
  if (has(/\b(pork|ham|bacon|sausage)\b/, ing)) return "pork";
  if (has(/\b(snack|chips|crisps|bites|trail mix|popcorn|energy)\b/, t)) return "snacks";
  return "vegetables";
}
function typeOf(r) { return TYPES[r.type] ? r.type : (r.type = guessType(r)); }
var LEVELS = { easy: "Easy", medium: "Medium", hard: "Hard" };
var LEVEL_IDS = ["easy", "medium", "hard"];

// Old cooking words, for the old and classic recipes.
var OLD_WORDS = [
  ["Yelk", "an old spelling of yolk, the yellow of an egg."],
  ["Gill", "half a cup, or four fluid ounces."],
  ["Quick oven or hot oven", "a hot oven, about 400 to 450 degrees Fahrenheit."],
  ["Moderate oven", "about 350 to 375 degrees Fahrenheit."],
  ["Slow oven", "about 300 to 325 degrees Fahrenheit."],
  ["Saltspoon", "about a quarter of a teaspoon."],
  ["Teacup", "about three quarters of a cup."],
  ["Wineglass", "about a quarter of a cup."],
  ["A pound of flour", "about three and a half cups of flour."],
  ["A pound of sugar", "about two cups of sugar."],
  ["A pound of butter", "two cups, or four sticks, of butter."],
  ["Size of an egg (butter)", "about a quarter of a cup."],
  ["Dredge", "to sprinkle with flour."],
  ["Scald", "to heat milk until it is just below boiling, with tiny bubbles at the edge."],
  ["Stew", "to cook slowly in a little liquid."],
  ["Forcemeat", "a seasoned stuffing of chopped meat or bread."],
  ["Paste", "pastry dough, such as pie crust."],
  ["Pearl ash or saleratus", "old leaveners; today use baking soda."],
  ["Emptins", "homemade yeast from the bottom of a beer barrel; today use yeast."],
  ["Spider", "a cast iron frying pan with legs."],
  ["Salamander", "a hot iron held over food to brown the top; today use the broiler."],
  ["Sippets", "small pieces of toast or fried bread."],
  ["Catsup", "an old spelling of ketchup; old catsups were made from mushrooms or walnuts as well as tomatoes."],
  ["Graham flour", "whole wheat flour."],
  ["Entire wheat flour", "whole wheat flour."]
];

// ---- Finding recipes ----------------------------------------------------------------------
function familyList(s) { return (s && s.family) || []; }
function allRecipes(s) { return RECIPES.concat(familyList(s)); }
function findRecipe(s, id) { return allRecipes(s).find(r => r.id === id) || null; }
function recipesIn(s, cat, level, type) {
  let list;
  if (USER_CATS.indexOf(cat) >= 0) list = familyList(s).filter(r => r.cat === cat);
  else if (cat === "drinks") list = RECIPES.filter(r => r.cat === "drinks" || (["old", "classic", "new"].indexOf(r.cat) >= 0 && typeOf(r) === "drinks")).concat(familyList(s).filter(r => typeOf(r) === "drinks"));
  else if (cat === "remedies") list = RECIPES.filter(r => r.cat === "remedies").concat(familyList(s).filter(r => typeOf(r) === "remedies"));
  else list = RECIPES.filter(r => r.cat === cat);
  return list.filter(r => (!level || r.level === level) && (!type || kindOf(r, cat) === type)).slice().sort((a, b) => a.title.localeCompare(b.title));
}
function countIn(s, cat, level, type) { return recipesIn(s, cat, level, type).length; }
// The kinds of meals in a section, with how many recipes each has.
function typesIn(s, cat) { const k = kindsFor(cat); return Object.keys(k).map(t => ({ id: t, name: k[t], count: countIn(s, cat, null, t) })).filter(x => x.count > 0); }
function words(text) { return String(text).toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/).filter(Boolean); }
// Every word typed must appear in the title, ingredients or steps. Title matches come first.
function search(s, text, cat) {
  const want = words(text); if (!want.length) return [];
  const out = [];
  for (const r of allRecipes(s)) {
    if (cat && r.cat !== cat) continue;
    const t = words(r.title).join(" "), body = words(r.ingredients.join(" ") + " " + r.steps.join(" ") + " " + (r.from || "")).join(" ");
    if (!want.every(w => t.includes(w) || body.includes(w))) continue;
    out.push({ r: r, score: want.filter(w => t.includes(w)).length });
  }
  return out.sort((a, b) => b.score - a.score || a.r.title.localeCompare(b.r.title)).map(x => x.r);
}

// ---- Words for one recipe -----------------------------------------------------------------
function sourceOf(r) {
  if (USER_CATS.indexOf(r.cat) >= 0) return r.from ? "From " + r.from + "." : r.cat === "family" ? "A family recipe." : "Your own recipe.";
  if (r.srcx !== undefined) return SOURCES_EXTRA[r.srcx].name + ".";
  return SOURCES[r.src].name + ".";
}
function catWord(r) { return r.cat === "remedies" ? "home remedy" : r.cat === "drinks" ? "drink" : CATS[r.cat].name.replace(" recipes", "").toLowerCase() + " recipe"; }
function safetyLines(r) { const out = []; if (r.safety) out.push("Safety: " + r.safety); if (r.doctor) out.push("Get medical help: " + r.doctor); return out; }
function timeText(r) {
  const parts = [];
  if (r.prep) parts.push("Prep " + r.prep); if (r.cook) parts.push("Cook " + r.cook); if (r.time) parts.push("Time " + r.time);
  return parts.join(", ");
}
function facts(r) {
  const f = [LEVELS[r.level] + " " + catWord(r) + (r.cat === "remedies" ? " for " + CAT_KINDS.remedies[kindOf(r, "remedies")].toLowerCase() : "") + (r.alcohol ? ", contains alcohol, 21 and over" : "")];
  if (r.serves) f.push("Makes " + r.serves);
  const t = timeText(r); if (t) f.push(t);
  f.push(r.ingredients.length ? r.ingredients.length + " ingredients" : "Ingredients are in the old directions");
  f.push(r.steps.length + (r.steps.length === 1 ? " step" : " steps"));
  return f.join(". ") + ".";
}
function ingredientsText(r) {
  if (!r.ingredients.length) return "This old recipe has no separate list. The ingredients are named in the steps.";
  return "Ingredients: " + r.ingredients.join(". ") + ".";
}
function stepsText(r) { return r.steps.map((s, i) => "Step " + (i + 1) + ". " + s).join(" "); }
function recipeSpeech(r) { return r.title + ". " + facts(r) + " " + (r.about ? r.about + " " : "") + ingredientsText(r) + " " + stepsText(r) + (r.safety || r.doctor ? " " + safetyLines(r).join(" ") : ""); }
function recipeCopy(r) {
  return r.title + "\n" + facts(r) + "\n\n" + (r.ingredients.length ? "Ingredients:\n" + r.ingredients.map(x => "- " + x).join("\n") + "\n\n" : "") +
    "Steps:\n" + r.steps.map((s, i) => (i + 1) + ". " + s).join("\n") + (r.notes ? "\n\nNotes: " + r.notes : "") + (r.safety || r.doctor ? "\n\n" + safetyLines(r).join("\n") : "") + "\n\nSource: " + sourceOf(r) + "\n(from Sona Recipe)";
}
function stepSpeech(r, i) { return "Step " + (i + 1) + " of " + r.steps.length + ". " + r.steps[i] + (i === r.steps.length - 1 ? " That was the last step." : ""); }
// Find a cooking time in a step, like "bake twenty minutes" or "for 15 minutes", for the timer.
var NUM = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, fifteen: 15, twenty: 20, "twenty-five": 25, thirty: 30, forty: 40, "forty-five": 45, fifty: 50, sixty: 60 };
function stepMinutes(text) {
  const m = /(\d+|[a-z]+(?:-[a-z]+)?)(?:\s+to\s+(?:\d+|[a-z]+(?:-[a-z]+)?))?\s+(minutes?|hours?)\b/i.exec(text);
  if (!m) return 0;
  const n = /^\d+$/.test(m[1]) ? parseInt(m[1], 10) : NUM[m[1].toLowerCase()];
  if (!n) return 0;
  return /^hour/i.test(m[2]) ? n * 60 : n;
}

// ---- Nutrition facts ------------------------------------------------------------------------
// Built-in new recipes carry the nutrition facts published with them (per serving).
// Classic and your own recipes get an estimate for the whole recipe from measured
// ingredients, using standard food values (per 100 grams: calories, fat, saturated fat,
// carbohydrate, fiber, protein, sodium in milligrams), with grams in one cup and in one item.
var FOOD = [
  [/\b(rum|vodka|gin|tequila|whiskey|whisky|bourbon|brandy|rye)\b/, [231, 0, 0, 0, 0, 0, 1], 236, 0],
  [/liqueur|triple sec/, [320, 0, 0, 35, 0, 0, 7], 236, 0],
  [/sparkling wine|champagne|\bwine\b/, [83, 0, 0, 2.7, 0, 0.1, 5], 236, 0],
  [/club soda|sparkling water|seltzer|\bbitters\b|worcestershire|hot sauce|tea bags?|\btea\b|coffee|espresso|matcha|rooibos|hibiscus|mint|basil|celery salt|cardamom|cloves/, [0, 0, 0, 0, 0, 0, 0], 240, 0],
  [/tonic water|ginger ale|ginger beer|lemon-lime soda|\bcola\b|\bsoda\b(?! water)/, [37, 0, 0, 9.6, 0, 0, 8], 244, 0],
  [/grenadine/, [268, 0, 0, 67, 0, 0, 27], 320, 0],
  [/cream of coconut/, [357, 16, 14, 53, 0, 1.2, 26], 300, 0],
  [/coconut milk/, [230, 24, 21, 6, 2, 2.3, 15], 240, 0],
  [/pineapple juice/, [53, 0.1, 0, 13, 0.2, 0.4, 2], 250, 0],
  [/cranberry juice/, [46, 0.1, 0, 12, 0.1, 0.4, 2], 253, 0],
  [/apple juice|apple cider|\bcider\b/, [46, 0.1, 0, 11, 0.2, 0.1, 4], 248, 0],
  [/tomato juice/, [17, 0.3, 0, 3.5, 0.4, 0.9, 250], 243, 0],
  [/prune juice/, [71, 0, 0, 17, 1, 0.6, 4], 256, 0],
  [/greek yogurt/, [97, 5, 3, 3.6, 0, 9, 35], 245, 0],
  [/yogurt/, [61, 3.3, 2.1, 4.7, 0, 3.5, 46], 245, 0],
  [/ice cream|sherbet/, [207, 11, 6.8, 24, 0.7, 3.5, 80], 132, 0],
  [/peanut butter/, [588, 50, 10, 20, 6, 25, 17], 258, 0],
  [/chocolate syrup/, [279, 1, 0.6, 65, 2.6, 2, 72], 300, 0],
  [/mango|pineapple|peach/, [60, 0.3, 0, 15, 1.6, 0.8, 1], 165, 150],
  [/watermelon/, [30, 0.2, 0, 7.6, 0.4, 0.6, 1], 152, 0],
  [/cucumber/, [15, 0.1, 0, 3.6, 0.5, 0.7, 2], 120, 300],
  [/\blemons?\b/, [29, 0.3, 0, 9.3, 2.8, 1.1, 2], 0, 58],
  [/\blimes?\b/, [30, 0.2, 0, 10.5, 2.8, 0.7, 2], 0, 67],
  [/\boranges?\b/, [47, 0.1, 0, 12, 2.4, 0.9, 0], 0, 131],
  [/\b(whole wheat|graham|entire wheat) flour|\bgraham\b/, [340, 2.5, 0.4, 72, 10.7, 13, 2], 120, 0],
  [/\bflour\b/, [364, 1, 0.2, 76, 2.7, 10, 2], 125, 0],
  [/corn ?meal|corn flour/, [370, 3.9, 0.5, 79, 7, 8, 35], 138, 0],
  [/rolled oats|oatmeal|\boats\b/, [379, 6.5, 1.1, 68, 10, 13, 6], 81, 0],
  [/cooked rice|boiled rice/, [130, 0.3, 0.1, 28, 0.4, 2.7, 1], 158, 0],
  [/\brice\b/, [365, 0.7, 0.2, 80, 1.3, 7, 5], 185, 0],
  [/macaroni|spaghetti|noodles|pasta/, [371, 1.5, 0.3, 75, 3, 13, 6], 105, 0],
  [/powdered sugar|confectioners/, [389, 0, 0, 100, 0, 0, 2], 120, 0],
  [/brown sugar/, [380, 0, 0, 98, 0, 0.1, 28], 220, 0],
  [/\bsugar\b/, [387, 0, 0, 100, 0, 0, 1], 200, 0],
  [/molasses/, [290, 0.1, 0, 75, 0, 0, 37], 337, 0],
  [/honey/, [304, 0, 0, 82, 0.2, 0.3, 4], 339, 0],
  [/maple syrup/, [260, 0.1, 0, 67, 0, 0, 12], 315, 0],
  [/corn syrup|\bsyrup\b/, [286, 0, 0, 78, 0, 0, 62], 328, 0],
  [/\bbutter\b/, [717, 81, 51, 0.1, 0, 0.9, 600], 227, 0],
  [/\blard\b|shortening|\bdrippings\b|\bsuet\b/, [900, 100, 40, 0, 0, 0, 0], 205, 0],
  [/\boil\b/, [884, 100, 14, 0, 0, 0, 0], 218, 0],
  [/heavy cream|thick cream|whipping cream|double cream/, [340, 36, 23, 2.8, 0, 2.8, 27], 238, 0],
  [/\bcream\b/, [195, 19, 12, 3.7, 0, 2.7, 40], 240, 0],
  [/sour milk|buttermilk/, [40, 0.9, 0.5, 4.8, 0, 3.3, 105], 245, 0],
  [/\bmilk\b/, [61, 3.3, 1.9, 4.8, 0, 3.2, 43], 244, 0],
  [/yolks?/, [322, 26.5, 9.6, 3.6, 0, 15.9, 48], 0, 17],
  [/whites? of|egg whites?|\bwhites?\b/, [52, 0.2, 0, 0.7, 0, 10.9, 166], 0, 33],
  [/\beggs?\b/, [143, 9.5, 3.1, 0.7, 0, 12.6, 142], 0, 50],
  [/cheese/, [403, 33, 21, 1.3, 0, 25, 621], 113, 0],
  [/cocoa/, [228, 13.7, 8.1, 58, 37, 19.6, 21], 86, 0],
  [/chocolate/, [501, 52, 32, 30, 17, 13, 24], 170, 28],
  [/raisins|currants|dates/, [299, 0.5, 0.1, 79, 3.7, 3.1, 11], 145, 0],
  [/walnut|almond|pecan|hazelnut|filbert|nut meats|\bnuts\b|peanuts/, [654, 65, 6, 14, 7, 15, 2], 117, 0],
  [/cocoanut|coconut/, [354, 33, 30, 15, 9, 3.3, 20], 80, 0],
  [/bread crumbs|cracker crumbs|crumbs/, [395, 5, 1, 72, 4.5, 13, 730], 108, 0],
  [/\bbread\b/, [265, 3.2, 0.7, 49, 2.7, 9, 491], 0, 28],
  [/corn ?starch/, [381, 0, 0, 91, 0.9, 0.3, 9], 128, 0],
  [/gelatine|gelatin/, [335, 0, 0, 0, 0, 86, 196], 112, 0],
  [/apples?/, [52, 0.2, 0, 14, 2.4, 0.3, 1], 110, 182],
  [/bananas?/, [89, 0.3, 0.1, 23, 2.6, 1.1, 1], 150, 118],
  [/berries|strawberr|raspberr|blueberr|cranberr|cherries/, [45, 0.3, 0, 11, 2.5, 0.7, 1], 145, 0],
  [/lemon juice|lime juice/, [22, 0.2, 0, 7, 0.3, 0.4, 1], 244, 0],
  [/orange juice/, [45, 0.2, 0, 10, 0.2, 0.7, 1], 248, 0],
  [/potato/, [77, 0.1, 0, 17, 2.2, 2, 6], 150, 213],
  [/onions?/, [40, 0.1, 0, 9.3, 1.7, 1.1, 4], 160, 110],
  [/tomato/, [18, 0.2, 0, 3.9, 1.2, 0.9, 5], 240, 123],
  [/carrots?/, [41, 0.2, 0, 10, 2.8, 0.9, 69], 128, 61],
  [/\bpeas\b/, [81, 0.4, 0.1, 14, 5.1, 5.4, 5], 145, 0],
  [/\bcorn\b/, [86, 1.4, 0.3, 19, 2, 3.3, 15], 154, 0],
  [/beans|lentils|chick ?peas/, [340, 1.2, 0.2, 61, 15, 21, 5], 184, 0],
  [/celery/, [16, 0.2, 0, 3, 1.6, 0.7, 80], 101, 40],
  [/cabbage|spinach|lettuce|greens/, [25, 0.1, 0, 5.8, 2.5, 1.3, 18], 70, 0],
  [/salt pork|bacon/, [541, 42, 14, 1.4, 0, 37, 1717], 0, 0],
  [/\bham\b/, [145, 5.5, 1.8, 1.5, 0, 21, 1203], 140, 0],
  [/chicken|fowl|turkey/, [239, 14, 3.8, 0, 0, 27, 82], 140, 0],
  [/beef|steak|veal|mutton|lamb|meat/, [200, 12, 5, 0, 0, 20, 60], 225, 0],
  [/pork|sausage/, [242, 14, 5, 0, 0, 27, 62], 225, 0],
  [/salmon/, [208, 13, 3, 0, 0, 20, 59], 140, 0],
  [/fish|cod|haddock|halibut|tuna/, [82, 0.7, 0.1, 0, 0, 18, 54], 140, 0],
  [/jelly|jam|marmalade|preserves/, [278, 0.1, 0, 69, 1, 0.4, 32], 320, 0],
  [/baking soda|\bsoda\b/, [0, 0, 0, 0, 0, 0, 27360], 220, 0],
  [/baking powder/, [53, 0, 0, 28, 0.2, 0, 10600], 220, 0],
  [/\bsalt\b/, [0, 0, 0, 0, 0, 0, 38758], 288, 0],
  [/water|\bice\b|vinegar|vanilla|extract|pepper|cinnamon|nutmeg|clove|ginger|mace|allspice|spice|paprika|mustard|herbs?|parsley|thyme|bay leaf|sage|yeast|cayenne|curry|flavoring|essence|coloring|lemon rind|orange rind|grated rind|zest|cream of tartar/, [0, 0, 0, 0, 0, 0, 0], 240, 0]
];
var UNITS = [[/^(cups?|c\.?)$/i, 1], [/^(tablespoons?|tbsp\.?|tbs\.?|T\.?)$/, 1 / 16], [/^(teaspoons?|tsp\.?|t\.?)$/, 1 / 48], [/^(quarts?|qt\.?)$/i, 4], [/^(pints?|pt\.?)$/i, 2], [/^gills?$/i, 0.5]];
var WEIGHTS = [[/^(pounds?|lbs?\.?)$/i, 454], [/^(ounces?|oz\.?)$/i, 28.35], [/^squares?$/i, 28]];
function amount(text) {
  const t = text.replace(/(\d)\s*([½¼¾⅓⅔⅛])/g, "$1 $2");
  const m = /^\s*(\d+(?:\.\d+)?)?\s*([½¼¾⅓⅔⅛]|\d+\/\d+)?/.exec(t);
  const frac = { "½": 0.5, "¼": 0.25, "¾": 0.75, "⅓": 1 / 3, "⅔": 2 / 3, "⅛": 0.125 };
  let n = m[1] ? parseFloat(m[1]) : 0;
  if (m[2]) n += frac[m[2]] !== undefined ? frac[m[2]] : (q => q[0] / q[1])(m[2].split("/").map(Number));
  return { n: n, rest: t.slice(m[0].length).trim() };
}
// The nutrition of one ingredient line, or null if it is not known.
function lineNutrition(line) {
  const low = line.toLowerCase();
  if (/few grains|few drops|a pinch|to taste|for garnish|for serving|optional/.test(low) && !/\d/.test(low.replace(/few drops/, ""))) return [0, 0, 0, 0, 0, 0, 0];
  const food = FOOD.find(f => f[0].test(low)); if (!food) return null;
  const a = amount(line); let grams = 0;
  const word = (a.rest.split(/\s+/)[0] || "").replace(/[,(]/g, "");
  const unit = UNITS.find(u => u[0].test(word)), weight = WEIGHTS.find(w => w[0].test(word));
  if (!a.n && food[1][0] === 0 && food[1][6] === 0) return [0, 0, 0, 0, 0, 0, 0];
  if (!a.n) return null;
  if (unit) grams = a.n * unit[1] * food[2];
  else if (weight) grams = a.n * weight[1];
  else if (food[3]) grams = a.n * food[3];
  else return food[1][0] === 0 && food[1][6] === 0 ? [0, 0, 0, 0, 0, 0, 0] : null;
  if (/and water|water and/.test(low) && /milk/.test(low)) grams /= 2;
  return food[1].map(v => v * grams / 100);
}
var NUT_NAMES = ["Calories", "Total fat", "Saturated fat", "Carbohydrate", "Fiber", "Protein", "Sodium"];
function estimate(ingredients) {
  if (!ingredients || !ingredients.length) return null;
  const sum = [0, 0, 0, 0, 0, 0, 0]; let known = 0;
  for (const line of ingredients) { const v = lineNutrition(line); if (v) { known++; v.forEach((x, i) => { sum[i] += x; }); } }
  if (known / ingredients.length < 0.75 || sum[0] < 20) return null;
  return sum;
}
// Lines describing the nutrition facts of a recipe, and how they were found.
function nutritionLines(r) {
  if (r.nutrition && r.nutrition.Calories) {
    const n = r.nutrition, out = ["Nutrition facts per serving" + (r.size ? " (" + r.size + ")" : "") + ", from " + (r.cat === "new" ? SOURCES[r.src].short : "the source") + ":"];
    for (const k of Object.keys(n)) out.push(k.replace("Total Fiber", "Fiber").replace("Dietary Fiber", "Fiber").replace("Total Carbohydrate", "Carbohydrate").replace("Carbohydrates", "Carbohydrate") + ": " + n[k] + (k === "Calories" ? "" : ""));
    return out;
  }
  if (r.nutritionText) return ["Nutrition facts, as you typed them:", r.nutritionText];
  if (r.cat === "old") return ["Nutrition facts are not available for this 1824 recipe, because it has no measured amounts."];
  const e = estimate(r.ingredients);
  if (!e) return ["Nutrition facts could not be estimated for this recipe, because some ingredients have no measured amounts or are not in the app's food list."];
  const round = (v, i) => i === 0 ? Math.round(v / 10) * 10 : i === 6 ? Math.round(v / 10) * 10 : Math.round(v);
  return ["Estimated nutrition facts for the whole recipe (an estimate from the ingredients, not exact):"].concat(e.map((v, i) => NUT_NAMES[i] + ": about " + round(v, i) + (i === 0 ? "" : i === 6 ? " mg" : " g")));
}

// ---- What is saved for each person ---------------------------------------------------------
function newSave() { return { favorites: [], cooked: {}, family: [], nextId: 1, viewed: [] }; }
function cleanRecipe(r) {
  if (!r || typeof r !== "object" || typeof r.title !== "string" || !r.title.trim()) return null;
  const lines = x => (Array.isArray(x) ? x : String(x || "").split("\n")).map(v => String(v).trim()).filter(Boolean).slice(0, 200);
  return { id: String(r.id || ""), cat: USER_CATS.indexOf(r.cat) >= 0 ? r.cat : "family", type: TYPES[r.type] ? r.type : "", nutritionText: String(r.nutritionText || "").trim().slice(0, 600), level: LEVELS[r.level] ? r.level : "easy", title: r.title.trim().slice(0, 120), from: String(r.from || "").trim().slice(0, 80),
    about: String(r.about || "").trim().slice(0, 400), serves: String(r.serves || "").trim().slice(0, 40), time: String(r.time || "").trim().slice(0, 40),
    prep: "", cook: "", ingredients: lines(r.ingredients), steps: lines(r.steps), notes: String(r.notes || "").trim().slice(0, 2000) };
}
function fixSave(s) {
  const d = newSave();
  if (!s || typeof s !== "object") return d;
  for (const k in d) if (!(k in s) || typeof s[k] !== typeof d[k] || Array.isArray(d[k]) !== Array.isArray(s[k])) s[k] = d[k];
  if (typeof s.nextId !== "number" || s.nextId < 1) s.nextId = 1;
  s.family = s.family.map(cleanRecipe).filter(Boolean);
  for (const r of s.family) { if (!/^f\d+$/.test(r.id) || s.family.filter(x => x.id === r.id).length > 1) r.id = "f" + s.nextId++; s.nextId = Math.max(s.nextId, parseInt(r.id.slice(1), 10) + 1); }
  const ok = id => !!findRecipe(s, id);
  s.favorites = s.favorites.filter(ok).filter((f, i, a) => a.indexOf(f) === i);
  s.viewed = s.viewed.filter(ok).filter((f, i, a) => a.indexOf(f) === i);
  for (const id of Object.keys(s.cooked)) if (!ok(id) || typeof s.cooked[id] !== "number" || s.cooked[id] < 1) delete s.cooked[id];
  return s;
}
// Check a family recipe before saving it. Returns an error to say, or "".
function checkRecipe(r) {
  if (!r.title || !r.title.trim()) return "Type a name for the recipe first.";
  if (!String(r.steps || "").trim() && !(Array.isArray(r.steps) && r.steps.length)) return "Add at least one step, one step on each line.";
  return "";
}
function saveFamily(s, input, id) {
  const r = cleanRecipe(Object.assign({}, input, { id: id || "f" + s.nextId }));
  if (!id) { s.nextId += 1; s.family.push(r); } else { const i = s.family.findIndex(x => x.id === id); if (i < 0) s.family.push(r); else s.family[i] = r; }
  return r;
}
function deleteFamily(s, id) {
  const i = s.family.findIndex(x => x.id === id); if (i < 0) return false;
  s.family.splice(i, 1); s.favorites = s.favorites.filter(f => f !== id); delete s.cooked[id]; s.viewed = s.viewed.filter(f => f !== id); return true;
}
function toggleFav(s, id) { const i = s.favorites.indexOf(id); if (i >= 0) { s.favorites.splice(i, 1); return false; } s.favorites.unshift(id); return true; }
function isFav(s, id) { return s.favorites.indexOf(id) >= 0; }
// Favorites grouped by kind of meal, in the usual order; newest first inside each kind.
function favoritesByType(s) {
  const list = s.favorites.map(id => findRecipe(s, id)).filter(Boolean);
  return TYPE_IDS.map(t => ({ id: t, name: TYPES[t], recipes: list.filter(r => typeOf(r) === t) })).filter(g => g.recipes.length);
}
function markCooked(s, id) { s.cooked[id] = (s.cooked[id] || 0) + 1; return s.cooked[id]; }
function markViewed(s, id) { if (s.viewed.indexOf(id) < 0) s.viewed.push(id); }
function progressLines(s) {
  const lines = [];
  for (const c of CAT_IDS) {
    const all = recipesIn(s, c);
    const cooked = all.filter(r => s.cooked[r.id]).length, seen = all.filter(r => s.viewed.indexOf(r.id) >= 0).length;
    if (c === "family") lines.push("Family recipes: " + all.length + " saved, " + cooked + " cooked.");
    else {
      const lv = LEVEL_IDS.map(l => LEVELS[l] + " " + all.filter(r => r.level === l && s.cooked[r.id]).length).join(", ");
      lines.push(CATS[c].name + ": " + seen + " of " + all.length + " looked at, " + cooked + " cooked (" + lv + ").");
    }
  }
  const times = Object.values(s.cooked).reduce((a, b) => a + b, 0);
  lines.push("Meals cooked in all: " + times + ".", "Favorites: " + s.favorites.length + ".");
  return lines;
}

var HELP_TEXT = "Sona Recipe, version " + VERSION + ". Copyright (C) 2026 Carol and Josh (jhdrummer3). Free software under the GNU Affero General Public License, version 3 or later. The built-in recipes are in the public domain.\n\n" +
  "Sections: Old recipes from 1824, classic recipes from 1910, new healthy recipes, your family recipes, my recipes for your own, home remedies, and drinks and beverages. Home remedies are sorted by problem, like stomach bugs, nausea, headaches and colds, and each one has safety notes and says when to get medical help; they are not a substitute for a doctor. Drinks are sorted into smoothies, teas, coffee and cocoa, lemonades, mocktails, mixed drinks with alcohol for adults 21 and over, and infused waters. In each section, choose a kind of meal, like chicken, fish, beef, pork or vegetables, then all recipes or only easy, medium or hard ones.\n\n" +
  "On a recipe you can hear the whole recipe, hear the ingredients, hear the nutrition facts, cook it step by step, save it as a favorite, mark it as cooked, or copy it to share. Family recipes can also be changed or deleted.\n\n" +
  "Cook step by step reads one step at a time. Press Right arrow, N or Enter for the next step, Left arrow or P for the step before, and R or Space to hear the step again. When a step names a time, like bake twenty minutes, the timer button offers that time.\n\n" +
  "Add a recipe: type the name, who it is from, how hard it is, how many it makes, the time, the ingredients one on each line, and the steps one on each line. It is saved in Family recipes for your profile.\n\n" +
  "My favorite recipes keeps every recipe you add to favorites, grouped by kind of meal, so you never have to look for them again. It is the first button on the home page, and the V key opens it from any page.\n\n" +
  "Keys on the home page: 1 old, 2 classic, 3 new, 4 family, 5 my recipes, 6 home remedies, 7 drinks, A add a recipe, S search, V my favorite recipes (from any page), T timer, W old cooking words. On a recipe: R hear it all, I ingredients, C cook step by step, F favorite, D mark as cooked, Y copy. Escape goes back. Anywhere: F1 help, F2 voice on or off, F3 sound effects on or off.\n\n" +
  "The app speaks with its own voice. If you use a screen reader, you can turn the app voice off in Settings, or turn off reading buttons as you move. Settings also has voice speed, large text and high contrast.\n\n" +
  "Sources: The Virginia Housewife by Mary Randolph, 1824; The Boston Cooking-School Cook Book by Fannie Merritt Farmer, 1910 edition; and heart-healthy recipes from the National Heart, Lung, and Blood Institute. Old recipes keep their old wording; check the old cooking words list, and use modern food safety, such as cooking meat and eggs all the way through.";
