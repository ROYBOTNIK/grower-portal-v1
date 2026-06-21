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

assert.equal(context.window.DEMO_DATA.organisations.length, 1);
assert.equal(context.window.DEMO_DATA.organisations[0].id, "brsm");
assert(context.window.DEMO_DATA.growers.every((grower) => grower.organisationId === "brsm"));
assert.deepEqual(Array.from(service.reportTypes), [
  "Receiving Report",
  "Preliminary Sizer Report",
  "Preliminary Packout Report"
]);

assert.deepEqual(Array.from(service.featureKeys), [
  "documents",
  "bin_receipts",
  "defect_loads",
  "preliminary_sizer",
  "preliminary_packout",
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
assert(!service.getNavigation().some(([route]) => route === "admin-feature-flags"));
assert.equal(service.canAccessRoute("admin-upload"), true);
assert.equal(service.canAccessRoute("grower-dashboard"), false);

let growerReports = service.listGrowerReports("grower-north-ridge");
assert(growerReports.some((report) => report.type === "Receiving Report" && report.unread === false));
assert(growerReports.some((report) => report.type === "Preliminary Sizer Report" && report.unread === true));
assert(!growerReports.some((report) => report.type === "Preliminary Packout Report"));

const queued = service.getReport("report-packout-review");
assert.equal(queued.status, "Review");
assert.equal(queued.fileName, "brsm-preliminary-packout-report-2026.pdf");

const publishedQueued = service.publishReport(queued.id);
assert.equal(publishedQueued.status, "Published");
growerReports = service.listGrowerReports("grower-north-ridge");
assert(growerReports.some((report) => report.id === queued.id && report.type === "Preliminary Packout Report"));
assert(service.getSnapshot().notifications.some((notice) => notice.channel === "sms" && notice.status === "queued"));

const reportInput = {
  growerId: "grower-north-ridge",
  type: "Receiving Report",
  season: "2026",
  reportFileId: "receiving-2026",
  notificationMode: "Email now",
  comment: "Ready for publication after review."
};

const review = service.createReport(reportInput, "Review");
assert.equal(review.status, "Review");
assert.equal(review.title, "Receiving Report - 2026");
assert.equal(review.fileName, "brsm-receiving-report-2026.pdf");
assert.equal(service.listGrowerReports("grower-north-ridge").some((report) => report.id === review.id), false);

const published = service.publishReport(review.id);
assert.equal(published.status, "Published");
assert.equal(service.listGrowerReports("grower-north-ridge").some((report) => report.id === review.id), true);
assert.equal(service.canAccessRoute("grower-documents"), false);

service.clearSession();
assert.equal(service.getSnapshot().role, "");
assert.deepEqual(Array.from(service.getNavigation()), []);
assert.equal(service.canAccessRoute("report-detail"), false);

service.setRole("grower");
assert(service.getNavigation().some(([route]) => route === "grower-documents"));
assert(!service.getNavigation().some(([route]) => route === "admin-upload"));
assert.equal(service.canAccessRoute("grower-dashboard"), true);
assert.equal(service.canAccessRoute("admin-upload"), false);
assert.equal(service.recordDownload(published.id).id, published.id);

console.log("Portal flow tests passed");
