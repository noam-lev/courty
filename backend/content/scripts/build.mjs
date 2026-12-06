// Compiles the YAML content in data/ to JSON in dist/ (gitignored). Runs on install, lint and test.
// Keys are written in snake_case in YAML (as in SPEC.md section 6) and converted to camelCase for the core schemas.
// Validation against the zod schemas happens in the tests (src/content.test.ts).
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const data = join(root, "data");
const dist = join(root, "dist");

const camel = (key) => key.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase());

function camelKeys(value) {
  if (Array.isArray(value)) return value.map(camelKeys);
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([k, v]) => [camel(k), camelKeys(v)]));
  }
  return value;
}

function readYaml(path) {
  try {
    return camelKeys(parse(readFileSync(path, "utf8")));
  } catch (error) {
    throw new Error(`${path}: ${error.message}`);
  }
}

const yamlFiles = (dir) =>
  readdirSync(dir)
    .filter((f) => f.endsWith(".yaml"))
    .sort()
    .map((f) => join(dir, f));

// One recipe per file. The file name is kept so the tests can check it matches the id.
const recipes = yamlFiles(join(data, "recipes")).map((path) => {
  const recipe = readYaml(path);
  if (recipe.times && recipe.times.totalMin === undefined) {
    recipe.times.totalMin = recipe.times.prepMin + recipe.times.cookMin; // SPEC 6.1: computed when not given
  }
  return recipe;
});
const recipeFiles = yamlFiles(join(data, "recipes")).map((p) => p.split("/").pop().replace(/\.yaml$/, ""));

// Ingredient files are grouped by category, each holding a list.
const ingredients = yamlFiles(join(data, "ingredients")).flatMap((path) => readYaml(path));

const out = {
  recipes,
  recipeFiles,
  ingredients,
  tags: readYaml(join(data, "tags.yaml")),
  allergens: readYaml(join(data, "allergens.yaml")),
  equipment: readYaml(join(data, "equipment.yaml")),
  glossary: readYaml(join(data, "glossary.yaml")),
};

mkdirSync(dist, { recursive: true });
for (const [name, value] of Object.entries(out)) {
  writeFileSync(join(dist, `${name}.json`), JSON.stringify(value, null, 2) + "\n");
}
console.log(`content: ${recipes.length} recipes, ${ingredients.length} ingredients -> dist/`);
