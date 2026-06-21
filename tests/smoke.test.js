import { existsSync, readFileSync } from "node:fs";

const requiredFiles = [
  "index.html",
  "assets/app.js",
  "assets/demo-data.js",
  "assets/portal-service.js",
  "assets/styles.css",
  "public/reports/report-manifest.json",
  "public/reports/brsm-receiving-report-2026.pdf",
  "public/reports/brsm-preliminary-sizer-report-2026.pdf",
  "public/reports/brsm-preliminary-packout-report-2026.pdf"
];

for (const file of requiredFiles) {
  if (!existsSync(file)) throw new Error(`Missing required file: ${file}`);
}

const html = readFileSync("index.html", "utf8");
const app = readFileSync("assets/app.js", "utf8");
const data = readFileSync("assets/demo-data.js", "utf8");
const service = readFileSync("assets/portal-service.js", "utf8");
const css = readFileSync("assets/styles.css", "utf8");
const manifest = readFileSync("public/reports/report-manifest.json", "utf8");
const runtime = `${html}\n${app}`;

for (const route of [
  "grower-dashboard",
  "grower-documents",
  "report-detail",
  "admin-dashboard",
  "admin-upload",
  "admin-growers",
  "admin-audit",
]) {
  if (!app.includes(route) && !html.includes(route)) throw new Error(`Missing route marker: ${route}`);
}

for (const marker of [
  "Enter as BRSM / Packhouse",
  "Enter as Grower",
  "Grower sign in",
  "loginForm",
  "Receiving Reports",
  "Preliminary Sizer Reports",
  "Preliminary Packout Reports",
  "Submit for Review",
  "Publish",
  "Reports requiring publication",
  "public/reports/",
  "Open PDF",
  "Download PDF",
  "publishReport",
  "toggle-sidebar",
  "sidebar-collapsed"
]) {
  if (!runtime.includes(marker) && !service.includes(marker) && !css.includes(marker)) {
    throw new Error(`Missing V1.0.3 marker: ${marker}`);
  }
}

for (const reportType of [
  "Receiving Report",
  "Preliminary Sizer Report",
  "Preliminary Packout Report"
]) {
  if (!data.includes(reportType) || !manifest.includes(reportType)) {
    throw new Error(`Missing report type: ${reportType}`);
  }
}

for (const forbidden of [
  "admin-feature-flags",
  "Feature visibility",
  "Module flags",
  "Daily digest",
  "Report period",
  "Pack date",
  "Report title",
  "Save draft",
  "Final Packout",
  "YTD Summary",
  "87.4% marketable",
  "alert request",
  "Demo Only",
  "Grower mock login",
  "Mock grower login accepted",
  "Demo data only",
  "No simulated notifications",
  "Download simulated",
  "mock report",
  "placeholder"
]) {
  if (runtime.includes(forbidden)) throw new Error(`Forbidden V1.0.3 runtime wording found: ${forbidden}`);
}

if (!css.includes(".preview-banner") || !css.includes("position: sticky")) {
  throw new Error("Preview banner is not sticky");
}

for (const forbidden of [
  "roleSelect",
  "growerSelect",
  "Open as grower",
  "view-as-grower",
  "system-handover"
]) {
  if (app.includes(forbidden)) throw new Error(`Forbidden runtime shortcut found: ${forbidden}`);
}

for (const forbidden of [
  /\bPack Days\b/i,
  /\bPack Day\b/i,
  /Defect Loads?/i,
  /Big Red/i,
  /Smiling Monkey/i,
  /\bV0\b/
]) {
  if (forbidden.test(`${html}\n${app}\n${data}`)) {
    throw new Error(`Forbidden wording found: ${forbidden}`);
  }
}

console.log("Smoke tests passed");
