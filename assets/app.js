(function () {
  const service = window.createPortalService(window.DEMO_DATA);
  const app = document.getElementById("app");
  let flash = "";

  const featureLabels = {
    documents: "Documents",
    bin_receipts: "Bin receipts",
    defect_loads: "Defect loads",
    preliminary_packout: "Preliminary packout",
    final_packout: "Final packout",
    pack_days_dashboard: "Pack days dashboard",
    ytd_reports: "YTD reports",
    sms_alerts: "SMS alerts",
    mcp_ingestion: "MCP ingestion"
  };

  function h(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  const pathRoutes = [
    ["admin/dashboard", "admin-dashboard"],
    ["admin/upload", "admin-upload"],
    ["admin/growers", "admin-growers"],
    ["admin/feature-flags", "admin-feature-flags"],
    ["admin/audit", "admin-audit"],
    ["admin/report", "report-detail"],
    ["grower/dashboard", "grower-dashboard"],
    ["grower/documents", "grower-documents"],
    ["grower/report", "report-detail"]
  ];

  function routeFromPath() {
    const path = location.pathname.toLowerCase().replace(/\/+$/, "");
    const match = pathRoutes.find(([suffix]) => path.endsWith(`/${suffix}`));
    return match ? match[1] : "";
  }

  function route() {
    return routeFromPath() || (location.hash || "#entry").replace(/^#\/?/, "") || "entry";
  }

  function navigate(hash) {
    if (hash === "entry" || hash === "login") {
      history.pushState(null, "", entryPath());
      render();
      return;
    }
    const next = `#${hash}`;
    if (location.hash === next) render();
    else location.hash = hash;
  }

  function entryPath() {
    const marker = location.pathname.match(/\/(?:admin|grower)(?:\/|$)/);
    if (marker) return location.pathname.slice(0, marker.index + 1) || "/";
    return location.pathname.replace(/index\.html$/i, "") || "/";
  }

  function pathRole() {
    if (/\/admin(?:\/|$)/i.test(location.pathname)) return "admin";
    if (/\/grower(?:\/|$)/i.test(location.pathname)) return "grower";
    return "";
  }

  function pageTitle(currentRoute) {
    const titles = {
      entry: "Demo entry",
      login: "Demo entry",
      "admin-dashboard": "Admin dashboard",
      "admin-upload": "Upload workflow",
      "admin-growers": "Grower onboarding",
      "admin-feature-flags": "Feature visibility",
      "admin-audit": "Audit and notifications",
      "grower-dashboard": "Grower dashboard",
      "grower-documents": "Document library",
      "report-detail": "Report detail",
      "system-handover": "V1 notes"
    };
    return titles[currentRoute] || "Grower Portal V1";
  }

  function tone(status) {
    return {
      Draft: "warning",
      Review: "info",
      Published: "success"
    }[status] || "neutral";
  }

  function pill(text, pillTone = "neutral") {
    return `<span class="pill ${pillTone}">${h(text)}</span>`;
  }

  function card(title, value, detail, enabled = true) {
    if (!enabled) return "";
    return `<article class="card metric-card"><span>${h(title)}</span><strong>${h(value)}</strong><small>${h(detail)}</small></article>`;
  }

  function shell(content) {
    const snapshot = service.getSnapshot();
    const org = snapshot.organisation;
    const grower = snapshot.grower;
    const orgOptions = window.DEMO_DATA.organisations
      .map((item) => `<option value="${h(item.id)}" ${item.id === org.id ? "selected" : ""}>${h(item.name)}</option>`)
      .join("");
    const navLinks = service.getNavigation()
      .map(([href, label]) => `<a href="#${h(href)}" ${route() === href ? "aria-current=\"page\"" : ""}>${h(label)}</a>`)
      .join("");
    const toolbar = snapshot.role === "admin"
      ? `<label>Packhouse<select id="orgSelect">${orgOptions}</select></label>`
      : `<div class="identity-card"><span>Signed in grower</span><strong>${h(grower.displayName)}</strong><small>${h(org.name)}</small></div>`;

    return `
      <div class="app-shell ${h(snapshot.role)}-shell">
        <aside class="sidebar">
          <div class="brand">
            <div class="brand-mark">GP</div>
            <div><strong>Grower Portal</strong><span>${snapshot.role === "admin" ? "Packhouse admin" : "Grower portal"}</span></div>
          </div>
          <nav class="nav-section" aria-label="Primary">${navLinks}</nav>
          <div class="sidebar-note">
            <strong>Demo boundary</strong>
            <span>Browser storage only. Production needs backend auth, private files, and server-side access rules.</span>
          </div>
        </aside>
        <main class="main-panel">
          <header class="topbar">
            <div>
              <span class="eyebrow">${h(org.name)}</span>
              <h1>${h(pageTitle(route()))}</h1>
            </div>
            <div class="toolbar">
              ${toolbar}
              <button class="ghost" data-action="exit-demo">Exit demo</button>
            </div>
          </header>
          <section class="context-strip">
            ${pill(snapshot.role === "admin" ? "Admin tools" : "Grower view", "info")}
            ${pill(grower.displayName)}
            ${pill("Demo data only", "warning")}
          </section>
          ${flash ? `<div class="result-box">${h(flash)}</div>` : ""}
          ${content}
        </main>
      </div>
    `;
  }

  function guarded(currentRoute, renderPage) {
    const requiredPathRole = pathRole();
    const role = service.getSnapshot().role;
    if ((requiredPathRole && role !== requiredPathRole) || !service.canAccessRoute(currentRoute)) {
      flash = "Choose the matching demo path to continue.";
      history.replaceState(null, "", entryPath());
      return renderEntry();
    }
    return renderPage();
  }

  function renderEntry() {
    return `
      <main class="entry-page">
        <section class="entry-hero">
          <div class="entry-copy">
            <div class="brand entry-brand">
              <div class="brand-mark">GP</div>
              <div><strong>Grower Portal</strong><span>V1.0.1 demo</span></div>
            </div>
            <span class="notice-chip">Demo only - synthetic packhouse and grower data</span>
            <h1>Choose a separated demo path.</h1>
            <p>Grower mode opens the mobile-friendly report portal. Packhouse Admin mode opens the publishing workflow for assigning, reviewing, and publishing mock reports.</p>
            ${flash ? `<div class="result-box">${h(flash)}</div>` : ""}
          </div>
          <div class="entry-actions">
            <button class="entry-card grower-entry" data-action="enter-grower">
              <span>Enter as Grower</span>
              <strong>View assigned reports</strong>
              <small>Grower dashboard, document library, report detail, and alert request only.</small>
            </button>
            <button class="entry-card admin-entry" data-action="enter-admin">
              <span>Enter as Packhouse Admin</span>
              <strong>Publish demo reports</strong>
              <small>Upload metadata, assign growers, manage feature visibility, and review audit activity.</small>
            </button>
            <button class="link-button" data-action="reset-demo">Reset demo data</button>
          </div>
        </section>
      </main>
    `;
  }

  function renderAdminDashboard() {
    return guarded("admin-dashboard", () => {
      const snapshot = service.getSnapshot();
      const reports = snapshot.reports;
      return shell(`
        <section class="grid metrics-grid">
          ${card("Published reports", reports.filter((report) => report.status === "Published").length, "Visible when feature flags allow")}
          ${card("In review", reports.filter((report) => report.status === "Review").length, "Ready for publish")}
          ${card("Draft reports", reports.filter((report) => report.status === "Draft").length, "Not grower visible")}
          ${card("Growers", snapshot.growers.length, "Demo accounts")}
          ${card("Feature flags on", service.featureKeys.filter((key) => service.featureEnabled(key)).length, "For this packhouse")}
          ${card("Notifications", snapshot.notifications.length, "Simulated only")}
        </section>
        <section class="two-column">
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Workflow</span><h2>Report queue</h2></div></div>
            ${renderWorkflowQueue(reports.slice(0, 5))}
            <button class="primary" data-action="open-upload">Create or upload mock report</button>
          </article>
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Activity</span><h2>Latest audit events</h2></div></div>
            ${renderAuditList(snapshot.auditLog.slice(0, 5))}
          </article>
        </section>
      `);
    });
  }

  function renderWorkflowQueue(reports) {
    if (!reports.length) return `<div class="empty-state">No reports for this packhouse yet.</div>`;
    return `<div class="workflow-list">${reports.map((report) => `
      <article class="workflow-card" data-report-id="${h(report.id)}" data-report-status="${h(report.status)}" data-report-title="${h(report.title)}">
        <div>
          <div class="document-title">${h(report.title)}</div>
          <div class="document-meta">${h(report.type)} | ${h(report.season)} | ${h(report.reportPeriod || report.packDate)}</div>
          <p>${h(report.summary)}</p>
        </div>
        <div class="document-actions">
          ${pill(report.status, tone(report.status))}
          ${report.status === "Draft" ? `<button class="secondary" data-action="send-review" data-id="${h(report.id)}">Send to review</button>` : ""}
          ${report.status === "Review" ? `<button class="primary" data-action="publish-report" data-id="${h(report.id)}">Publish</button>` : ""}
          <button class="secondary" data-action="open-report-detail" data-id="${h(report.id)}">Details</button>
        </div>
      </article>
    `).join("")}</div>`;
  }

  function renderAdminUpload() {
    return guarded("admin-upload", () => {
      const snapshot = service.getSnapshot();
      const growerOptions = snapshot.growers
        .map((grower) => `<option value="${h(grower.id)}" ${grower.id === snapshot.grower.id ? "selected" : ""}>${h(grower.displayName)}</option>`)
        .join("");
      return shell(`
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Mock upload</span><h2>Metadata capture</h2></div></div>
          <div class="context-strip">
            ${pill("1 Draft", "warning")}
            ${pill("2 Review", "info")}
            ${pill("3 Published", "success")}
            ${pill(service.featureEnabled("mcp_ingestion") ? "MCP draft suggestions on" : "MCP ingestion off")}
          </div>
          <form id="uploadForm" class="form-grid">
            <label>Report type
              <select name="type" required>
                <option>Final Packout</option>
                <option>Preliminary Packout</option>
                <option>Defect Load</option>
                <option>Bin Receipt</option>
                <option>YTD Summary</option>
              </select>
            </label>
            <label>Grower
              <select name="growerId" required>${growerOptions}</select>
            </label>
            <label>Season
              <input name="season" value="2026 Demo Season" required />
            </label>
            <label>Report period
              <input name="reportPeriod" value="Pack Day 09" required />
            </label>
            <label>Pack date
              <input name="packDate" type="date" value="2026-06-19" required />
            </label>
            <label>Notification
              <select name="notificationMode">
                <option>Email immediately</option>
                <option>Email and SMS</option>
                <option>Daily digest</option>
                <option>No notification</option>
              </select>
            </label>
            <label class="full-width">Report title
              <input name="title" value="Final Packout Report - New Demo Upload" required />
            </label>
            <label class="full-width">File placeholder
              <input name="placeholderFile" value="mock-report-placeholder.pdf" required />
            </label>
            <label class="full-width">Summary
              <textarea name="summary" required>Browser-only mock report metadata. No real grower data or private documents are included.</textarea>
            </label>
            <div class="full-width action-row">
              <button class="secondary" type="button" data-action="save-draft">Save draft</button>
              <button class="primary" type="submit">Submit for review</button>
            </div>
          </form>
        </section>
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Queue</span><h2>Draft to review to published</h2></div></div>
          ${renderWorkflowQueue(snapshot.reports)}
        </section>
      `);
    });
  }

  function renderAdminGrowers() {
    return guarded("admin-growers", () => {
      const rows = service.getSnapshot().growers.map((grower) => `
        <tr>
          <td>${h(grower.growerCode)}</td>
          <td>${h(grower.displayName)}</td>
          <td>${h(grower.contact)}</td>
          <td>${pill(grower.onboardingStatus, grower.onboardingStatus === "Active" ? "success" : "warning")}</td>
          <td>${h(grower.alertPreference)}</td>
        </tr>
      `).join("");
      return shell(`
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Onboarding</span><h2>Grower list</h2></div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Code</th><th>Grower</th><th>Contact</th><th>Status</th><th>Alerts</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `);
    });
  }

  function renderFeatureFlags() {
    return guarded("admin-feature-flags", () => shell(`
      <section class="card">
        <div class="section-heading"><div><span class="eyebrow">Feature visibility</span><h2>Module flags</h2></div></div>
        <p>These controls affect demo visibility only. Production must enforce equivalent rules server-side.</p>
        <div class="flag-grid">
          ${service.featureKeys.map((key) => `
            <label class="flag-card">
              <input type="checkbox" data-feature="${h(key)}" ${service.featureEnabled(key) ? "checked" : ""} />
              <span>${h(featureLabels[key])}</span>
            </label>
          `).join("")}
        </div>
      </section>
    `));
  }

  function renderAuditList(items) {
    if (!items.length) return `<div class="empty-state">No audit events yet.</div>`;
    return `<ul class="activity-list">${items.map((item) => `<li><strong>${h(item.at)}</strong> - ${h(item.actor)}: ${h(item.action)}</li>`).join("")}</ul>`;
  }

  function renderAdminAudit() {
    return guarded("admin-audit", () => {
      const snapshot = service.getSnapshot();
      return shell(`
        <section class="two-column">
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Audit</span><h2>Activity log</h2></div></div>
            ${renderAuditList(snapshot.auditLog)}
          </article>
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Notifications</span><h2>Email/SMS simulation</h2></div></div>
            ${renderNotifications(snapshot.notifications)}
          </article>
        </section>
      `);
    });
  }

  function renderNotifications(items) {
    if (!items.length) return `<div class="empty-state">No simulated notifications yet.</div>`;
    return `<div class="document-list">${items.map((item) => `
      <article class="document-card">
        <div>
          <div class="document-title">${h(item.channel.toUpperCase())} - ${h(item.status)}</div>
          <div class="document-meta">${h(item.at)}</div>
          <p>${h(item.body)}</p>
        </div>
      </article>
    `).join("")}</div>`;
  }

  function renderGrowerDashboard() {
    return guarded("grower-dashboard", () => {
      const snapshot = service.getSnapshot();
      const metrics = window.DEMO_DATA.metrics[snapshot.grower.id] || window.DEMO_DATA.metrics["grower-north-ridge"];
      const reports = service.listGrowerReports();
      const unread = reports.filter((report) => report.unread).length;
      const latest = reports[0];
      return shell(`
        <section class="grower-hero card">
          <div>
            <span class="eyebrow">Welcome back, ${h(snapshot.grower.displayName)}</span>
            <h2>${h(metrics.season)}</h2>
            <p>Freshly published packhouse reports and current-season activity are collected here for this demo grower only.</p>
            <div class="hero-stats">
              ${pill(`${metrics.marketablePercent}% marketable`, "success")}
              ${pill(`Updated ${metrics.lastUpdated}`)}
            </div>
          </div>
          <article class="new-report-card">
            <span>New reports</span>
            <strong>${h(unread)}</strong>
            <small>${latest ? h(latest.title) : "No new report yet"}</small>
            <button class="primary" data-action="open-documents">Open my reports</button>
          </article>
        </section>
        <section class="grid metrics-grid grower-metrics">
          ${card("Receipted bins", metrics.receiptedBins, metrics.season, service.featureEnabled("bin_receipts"))}
          ${card("Pack days", metrics.packDays, "Completed pack days", service.featureEnabled("pack_days_dashboard"))}
          ${card("Defect loads", metrics.defectLoads, "Requires attention", service.featureEnabled("defect_loads"))}
          ${card("Preliminary packout", metrics.preliminaryPackouts, "Published", service.featureEnabled("preliminary_packout"))}
          ${card("Final packout", metrics.finalPackouts, "Published", service.featureEnabled("final_packout"))}
          ${card("YTD reports", metrics.ytdReports || 0, "Available exports", service.featureEnabled("ytd_reports"))}
        </section>
        <section class="card alert-card">
          <div class="section-heading"><div><span class="eyebrow">Alerts</span><h2>Notification preferences</h2></div></div>
          <p>${h(snapshot.grower.alertPreference)}</p>
          <label class="check-row"><input type="checkbox" checked disabled /> Email report available notice</label>
          <label class="check-row"><input type="checkbox" ${service.featureEnabled("sms_alerts") ? "checked" : ""} disabled /> SMS available when enabled by packhouse</label>
          <button class="secondary" data-action="request-alerts">Simulate alert request</button>
        </section>
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Recently published</span><h2>Reports</h2></div></div>
          ${renderReportList(reports.slice(0, 3))}
        </section>
      `);
    });
  }

  function renderReportList(reports) {
    if (!service.featureEnabled("documents")) {
      return `<div class="empty-state">Documents are disabled for this demo packhouse.</div>`;
    }
    if (!reports.length) return `<div class="empty-state">No reports match this view.</div>`;
    return `<div class="document-list">${reports.map((report) => `
      <article class="document-card">
        <div>
          <div class="document-card-head">
            <span class="document-type">${h(report.type)}</span>
            ${report.unread ? pill("New", "warning") : pill("Read")}
          </div>
          <div class="document-title">${h(report.title)}</div>
          <div class="document-meta">
            <span>${h(report.season)}</span>
            <span>Published ${h(report.publishedAt || "Not published")}</span>
            <span>v${h(report.version)}</span>
          </div>
          <p>${h(report.summary)}</p>
        </div>
        <div class="document-actions">
          ${pill(report.status, tone(report.status))}
          <button class="primary" data-action="open-report-detail" data-id="${h(report.id)}">View</button>
          <button class="secondary" data-action="download-report" data-id="${h(report.id)}">Download</button>
        </div>
      </article>
    `).join("")}</div>`;
  }

  function renderGrowerDocuments() {
    return guarded("grower-documents", () => {
      const reports = service.listGrowerReports();
      const types = ["All", ...new Set(reports.map((report) => report.type))];
      const selectedType = sessionStorage.getItem("gp_v1_type_filter") || "All";
      const filtered = selectedType === "All" ? reports : reports.filter((report) => report.type === selectedType);
      return shell(`
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Private library</span><h2>My reports</h2></div></div>
          <div class="filters">
            <label>Report type
              <select id="typeFilter">${types.map((type) => `<option value="${h(type)}" ${selectedType === type ? "selected" : ""}>${h(type)}</option>`).join("")}</select>
            </label>
          </div>
          ${renderReportList(filtered)}
        </section>
      `);
    });
  }

  function renderReportDetail() {
    return guarded("report-detail", () => {
      const snapshot = service.getSnapshot();
      const report = service.getReport(snapshot.activeReportId) || snapshot.reports[0];
      if (!report) return shell(`<section class="card"><div class="empty-state">No report selected.</div></section>`);
      const grower = window.DEMO_DATA.growers.find((item) => item.id === report.growerId);
      const isAdmin = snapshot.role === "admin";
      const growerCanSee = service.listGrowerReports(snapshot.grower.id).some((item) => item.id === report.id);
      if (!isAdmin && !growerCanSee) {
        return shell(`<section class="card"><div class="empty-state">This report is not visible to the current grower account.</div></section>`);
      }
      return shell(`
        <section class="card detail-card">
          <div class="section-heading">
            <div><span class="eyebrow">${h(report.type)}</span><h2>${h(report.title)}</h2></div>
            ${pill(report.status, tone(report.status))}
          </div>
          <div class="detail-grid">
            <div><span>Grower</span><strong>${h(grower ? grower.displayName : "Demo grower")}</strong></div>
            <div><span>Season</span><strong>${h(report.season)}</strong></div>
            <div><span>Period</span><strong>${h(report.reportPeriod || report.packDate)}</strong></div>
            <div><span>File</span><strong>${h(report.placeholderFile)}</strong></div>
          </div>
          <div class="report-preview">
            <strong>Report summary</strong>
            <p>${h(report.summary)}</p>
          </div>
          <div class="action-row">
            ${isAdmin && report.status === "Draft" ? `<button class="secondary" data-action="send-review" data-id="${h(report.id)}">Send to review</button>` : ""}
            ${isAdmin && report.status === "Review" ? `<button class="primary" data-action="publish-report" data-id="${h(report.id)}">Publish</button>` : ""}
            ${!isAdmin ? `<button class="primary" data-action="view-report" data-id="${h(report.id)}">Record view</button>` : ""}
            ${!isAdmin ? `<button class="secondary" data-action="download-report" data-id="${h(report.id)}">Download</button>` : ""}
            <button class="secondary" data-action="${isAdmin ? "open-upload" : "open-documents"}">Back</button>
          </div>
        </section>
      `);
    });
  }

  function renderSystemHandover() {
    if (!service.getSnapshot().role) {
      flash = "Choose a demo path to continue.";
      history.replaceState(null, "", entryPath());
      return renderEntry();
    }
    return shell(`
      <section class="card">
        <div class="section-heading"><div><span class="eyebrow">Version map</span><h2>V1 demo status</h2></div></div>
        <p>V0 remains archived as a static concept preview. V1 is the active MVP portal at <code>output_repo/grower-portal-v1/</code>.</p>
        <div class="code-block">npm test\nnpm run build\nnpm run dev</div>
        <p>Mocked parts: authentication, private storage, file preview/download, email/SMS sending, backend audit persistence, and MCP ingestion.</p>
        <button class="secondary" data-action="reset-demo">Reset demo state</button>
      </section>
    `);
  }

  function formValues(form) {
    const data = new FormData(form);
    return Object.fromEntries(data.entries());
  }

  function createFromForm(status) {
    const form = document.getElementById("uploadForm");
    if (!form || !form.reportValidity()) return null;
    return service.createReport(formValues(form), status);
  }

  function handleUpload(event) {
    event.preventDefault();
    const report = createFromForm("Review");
    if (report) {
      flash = `${report.title} submitted for review. Publish it from the queue to make it visible to the grower.`;
      render();
    }
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "enter-grower") {
      flash = "";
      service.setRole("grower");
      navigate("grower-dashboard");
    }
    if (action === "enter-admin") {
      flash = "";
      service.setRole("admin");
      navigate("admin-dashboard");
    }
    if (action === "exit-demo") {
      service.clearSession();
      flash = "Demo session cleared.";
      navigate("entry");
    }
    if (action === "open-upload") navigate("admin-upload");
    if (action === "open-documents") navigate("grower-documents");
    if (action === "save-draft") {
      const report = createFromForm("Draft");
      if (report) flash = `${report.title} saved as a draft.`;
    }
    if (action === "send-review") {
      const report = service.sendToReview(id);
      if (report) flash = `${report.title} moved to review.`;
    }
    if (action === "publish-report") {
      const report = service.publishReport(id);
      if (report) flash = `${report.title} published and now visible to its grower when feature flags allow.`;
    }
    if (action === "open-report-detail") {
      service.setActiveReport(id);
      navigate("report-detail");
    }
    if (action === "view-report") {
      const report = service.recordView(id);
      if (report) flash = `View recorded for ${report.title}.`;
    }
    if (action === "download-report") {
      const report = service.recordDownload(id);
      if (report) flash = `Download simulated for ${report.title}. Production would use an authenticated file request.`;
    }
    if (action === "request-alerts") {
      const notice = service.requestAlert();
      flash = `Alert request simulated by ${notice.channel}. No report details were sent.`;
    }
    if (action === "reset-demo") {
      service.resetDemo();
      flash = "Demo state reset.";
      navigate("entry");
    }
    render();
  }

  function bind() {
    const orgSelect = document.getElementById("orgSelect");
    if (orgSelect) orgSelect.addEventListener("change", (event) => { service.setOrganisation(event.target.value); render(); });
    const uploadForm = document.getElementById("uploadForm");
    if (uploadForm) uploadForm.addEventListener("submit", handleUpload);
    const typeFilter = document.getElementById("typeFilter");
    if (typeFilter) typeFilter.addEventListener("change", (event) => { sessionStorage.setItem("gp_v1_type_filter", event.target.value); render(); });
    document.querySelectorAll("[data-feature]").forEach((input) => {
      input.addEventListener("change", (event) => {
        service.setFeature(event.target.dataset.feature, event.target.checked);
        render();
      });
    });
    app.onclick = handleClick;
  }

  function render() {
    const current = route();
    const views = {
      entry: renderEntry,
      login: renderEntry,
      "admin-dashboard": renderAdminDashboard,
      "admin-upload": renderAdminUpload,
      "admin-growers": renderAdminGrowers,
      "admin-feature-flags": renderFeatureFlags,
      "admin-audit": renderAdminAudit,
      "grower-dashboard": renderGrowerDashboard,
      "grower-documents": renderGrowerDocuments,
      "report-detail": renderReportDetail,
      "system-handover": renderSystemHandover
    };
    app.innerHTML = (views[current] || renderEntry)();
    bind();
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("popstate", render);
  render();
})();
