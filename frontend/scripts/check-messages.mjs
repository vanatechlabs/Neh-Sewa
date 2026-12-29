// Checks that messages/en.json and messages/hi.json have exactly the same keys,
// no empty strings, and the same {placeholders} in every message.
// Run: npm run check:i18n
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const load = (locale) => JSON.parse(readFileSync(join(root, "messages", `${locale}.json`), "utf8"));

function flatten(obj, prefix = "", out = {}) {
  for (const [key, value] of Object.entries(obj)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === "object") flatten(value, path, out);
    else out[path] = value;
  }
  return out;
}

const placeholders = (s) =>
  [...String(s).matchAll(/\{\s*([a-zA-Z0-9_]+)/g)]
    .map((m) => m[1])
    .sort()
    .join(",");

const en = flatten(load("en"));
const hi = flatten(load("hi"));
const problems = [];

for (const key of Object.keys(en)) {
  if (!(key in hi)) problems.push(`Missing in hi.json: ${key}`);
}
for (const key of Object.keys(hi)) {
  if (!(key in en)) problems.push(`Missing in en.json: ${key}`);
}
for (const [key, value] of Object.entries(en)) {
  if (String(value).trim() === "") problems.push(`Empty in en.json: ${key}`);
  if (key in hi) {
    if (String(hi[key]).trim() === "") problems.push(`Empty in hi.json: ${key}`);
    if (placeholders(value) !== placeholders(hi[key])) {
      problems.push(
        `Placeholder mismatch at ${key}: en {${placeholders(value)}} vs hi {${placeholders(hi[key])}}`,
      );
    }
  }
}

if (problems.length) {
  console.error(
    `✗ ${problems.length} translation problem(s):\n` + problems.map((p) => `  - ${p}`).join("\n"),
  );
  process.exit(1);
}
console.log(`✓ ${Object.keys(en).length} keys match in en.json and hi.json`);
