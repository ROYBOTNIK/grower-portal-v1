import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const banned = [
  "sk_live_",
  "sk_test_",
  "api_key=",
  "password=",
  "PRIVATE KEY",
  "BEGIN RSA",
  "service_account"
];

function walk(dir) {
  const results = [];
  for (const name of readdirSync(dir)) {
    if (["node_modules", "dist", ".git"].includes(name)) continue;
    const path = join(dir, name);
    const stat = statSync(path);
    if (stat.isDirectory()) results.push(...walk(path));
    else results.push(path);
  }
  return results;
}

for (const file of walk(".")) {
  if (file.replaceAll("\\", "/").endsWith("tests/lint-content.js")) continue;
  if (/\.(jpe?g|pdf|png)$/i.test(file)) continue;
  const text = readFileSync(file, "utf8");
  for (const token of banned) {
    if (text.includes(token)) {
      throw new Error(`Banned token '${token}' found in ${file}`);
    }
  }
}

console.log("Content lint passed");
