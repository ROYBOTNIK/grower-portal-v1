import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "index.html",
  "assets/app.js",
  "assets/demo-data.js",
  "assets/portal-service.js",
  "assets/styles.css"
];

for (const file of requiredFiles) {
  if (!existsSync(file)) throw new Error(`Missing required file: ${file}`);
}

const html = readFileSync("index.html", "utf8");
const app = readFileSync("assets/app.js", "utf8");
const data = readFileSync("assets/demo-data.js", "utf8");
const service = readFileSync("assets/portal-service.js", "utf8");

for (const route of [
  "grower-dashboard",
  "grower-documents",
  "report-detail",
  "admin-dashboard",
  "admin-upload",
  "admin-growers",
  "admin-feature-flags",
  "admin-audit",
  "system-handover"
]) {
  if (!app.includes(route) && !html.includes(route)) throw new Error(`Missing route marker: ${route}`);
}

for (const feature of [
  "documents",
  "bin_receipts",
  "defect_loads",
  "preliminary_packout",
  "final_packout",
  "pack_days_dashboard",
  "ytd_reports",
  "sms_alerts",
  "mcp_ingestion"
]) {
  if (!data.includes(feature) || !service.includes(feature)) throw new Error(`Missing feature flag: ${feature}`);
}

for (const marker of [
  "Demo only",
  "assets/portal-service.js",
  "entry-page",
  "Enter as Grower",
  "Enter as Packhouse Admin",
  "exit-demo",
  "canAccessRoute",
  "Save draft",
  "Submit for review",
  "publishReport",
  "requestAlert",
  "recordDownload"
]) {
  if (!html.includes(marker) && !app.includes(marker) && !service.includes(marker)) {
    throw new Error(`Missing V1 marker: ${marker}`);
  }
}

for (const forbidden of [
  "roleSelect",
  "growerSelect",
  "Open as grower",
  "view-as-grower"
]) {
  if (app.includes(forbidden)) throw new Error(`Forbidden V1.0.1 runtime shortcut found: ${forbidden}`);
}

console.log("Smoke tests passed");
