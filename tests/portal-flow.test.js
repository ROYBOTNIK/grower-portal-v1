import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";

const context = {
  console,
  window: {}
};

vm.runInNewContext(readFileSync("assets/demo-data.js", "utf8"), context);
vm.runInNewContext(readFileSync("assets/portal-service.js", "utf8"), context);

const service = context.window.createPortalService(context.window.DEMO_DATA, {
  storage: context.window.createMemoryStorage(),
  now: () => new Date("2026-06-19T12:00:00Z"),
  idFactory: () => "test-report"
});

assert.deepEqual(Array.from(service.featureKeys), [
  "documents",
  "bin_receipts",
  "defect_loads",
  "preliminary_packout",
  "final_packout",
  "pack_days_dashboard",
  "ytd_reports",
  "sms_alerts",
  "mcp_ingestion"
]);

assert.equal(service.getSnapshot().role, "");
assert.deepEqual(Array.from(service.getNavigation()), []);
assert.equal(service.canAccessRoute("grower-dashboard"), false);
assert.equal(service.canAccessRoute("admin-upload"), false);

service.setRole("admin");
assert(service.getNavigation().some(([route]) => route === "admin-upload"));
assert(!service.getNavigation().some(([route]) => route === "grower-documents"));
assert(!service.getNavigation().some(([route]) => route === "login" || route === "system-handover"));
assert.equal(service.canAccessRoute("admin-upload"), true);
assert.equal(service.canAccessRoute("grower-dashboard"), false);

const reportInput = {
  growerId: "grower-coastal-block",
  title: "Final Packout Report - Test Upload",
  type: "Final Packout",
  season: "2026 Demo Season",
  reportPeriod: "Pack Day 10",
  packDate: "2026-06-19",
  placeholderFile: "mock-test.pdf",
  notificationMode: "Email and SMS",
  summary: "Synthetic test report."
};

const draft = service.createReport(reportInput, "Draft");
assert.equal(draft.status, "Draft");
assert.equal(service.listGrowerReports("grower-coastal-block").some((report) => report.id === draft.id), false);

const review = service.sendToReview(draft.id);
assert.equal(review.status, "Review");
assert.equal(service.listGrowerReports("grower-coastal-block").some((report) => report.id === draft.id), false);

const published = service.publishReport(draft.id);
assert.equal(published.status, "Published");
assert.equal(service.listGrowerReports("grower-coastal-block").some((report) => report.id === draft.id), true);
assert(service.getSnapshot().notifications.some((notice) => notice.channel === "sms" && notice.status.includes("blocked")));
assert.equal(service.canAccessRoute("grower-documents"), false);

service.setFeature("documents", false);
assert.equal(service.listGrowerReports("grower-coastal-block").some((report) => report.id === draft.id), false);
service.setFeature("documents", true);
service.setFeature("final_packout", false);
assert.equal(service.listGrowerReports("grower-coastal-block").some((report) => report.id === draft.id), false);
service.setFeature("final_packout", true);

service.clearSession();
assert.equal(service.getSnapshot().role, "");
assert.deepEqual(Array.from(service.getNavigation()), []);
assert.equal(service.canAccessRoute("report-detail"), false);

service.setRole("grower");
assert(service.getNavigation().some(([route]) => route === "grower-documents"));
assert(!service.getNavigation().some(([route]) => route === "admin-upload"));
assert(!service.getNavigation().some(([route]) => route === "login" || route === "system-handover"));
assert.equal(service.canAccessRoute("grower-dashboard"), true);
assert.equal(service.canAccessRoute("admin-upload"), false);

service.setGrower("grower-north-ridge");
assert.equal(service.recordView(draft.id), null);
service.setGrower("grower-coastal-block");
assert.equal(service.recordDownload(draft.id).id, draft.id);

console.log("Portal flow tests passed");
