(function () {
  const service = window.createPortalService(window.DEMO_DATA);
  const app = document.getElementById("app");
  const SIDEBAR_KEY = "gp_v1_sidebar_collapsed";
  let flash = "";

  function h(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      "\"": "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function getLocal(key) {
    try {
      return localStorage.getItem(key);
    } catch (_error) {
      return null;
    }
  }

  function setLocal(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (_error) {
      // Storage can be unavailable in private browser modes; the UI still works.
    }
  }

  function sidebarCollapsed() {
    return getLocal(SIDEBAR_KEY) === "true";
  }

  function entryPath() {
    const marker = location.pathname.match(/\/(?:admin|grower)(?:\/|$)/);
    if (marker) return location.pathname.slice(0, marker.index + 1) || "/";
    return location.pathname.replace(/index\.html$/i, "") || "/";
  }

  function rootUrl(path) {
    const base = entryPath().replace(/\/?$/, "/");
    return `${base}${path.replace(/^\/+/, "")}`;
  }

  function reportFileUrl(report) {
    return report && report.fileName ? rootUrl(`public/reports/${report.fileName}`) : "";
  }

  const pathRoutes = [
    ["admin/dashboard", "admin-dashboard"],
    ["admin/upload", "admin-upload"],
    ["admin/growers", "admin-growers"],
    ["admin/audit", "admin-audit"],
    ["admin/report", "report-detail"],
    ["grower/dashboard", "grower-dashboard"],
    ["grower/documents", "grower-documents"],
    ["grower/reports", "grower-documents"],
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
    if (hash === "entry") {
      history.pushState(null, "", entryPath());
      render();
      return;
    }
    const next = `#${hash}`;
    if (location.hash === next) render();
    else location.hash = hash;
  }

  function pathRole() {
    if (/\/admin(?:\/|$)/i.test(location.pathname)) return "admin";
    if (/\/grower(?:\/|$)/i.test(location.pathname)) return "grower";
    return "";
  }

  function pageTitle(currentRoute) {
    const titles = {
      entry: "Guided entry",
      login: "Grower sign in",
      "admin-dashboard": "BRSM dashboard",
      "admin-upload": "Report workflow",
      "admin-growers": "Grower list",
      "admin-audit": "Activity",
      "grower-dashboard": "Grower dashboard",
      "grower-documents": "Reports",
      "report-detail": "Report detail"
    };
    return titles[currentRoute] || "Grower Portal";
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

  function reportCount(reports, type, status = "") {
    return reports.filter((report) => report.type === type && (!status || report.status === status)).length;
  }

  function shell(content) {
    const snapshot = service.getSnapshot();
    const org = snapshot.organisation;
    const grower = snapshot.grower;
    const collapsed = sidebarCollapsed();
    const navLinks = service.getNavigation()
      .map(([href, label]) => `<a href="#${h(href)}" title="${h(label)}" ${route() === href ? "aria-current=\"page\"" : ""}><span class="nav-icon" aria-hidden="true">${h(label.slice(0, 1))}</span><span class="nav-label">${h(label)}</span></a>`)
      .join("");
    const toolbar = snapshot.role === "admin"
      ? `<div class="identity-card"><span>Packhouse</span><strong>${h(org.name)}</strong><small>Report publication</small></div>`
      : `<div class="identity-card"><span>Signed in grower</span><strong>${h(grower.displayName)}</strong><small>${h(org.name)}</small></div>`;

    return `
      <div class="app-shell ${h(snapshot.role)}-shell ${collapsed ? "sidebar-collapsed" : ""}">
        <aside class="sidebar">
          <div class="brand">
            <img class="brand-logo" src="${h(rootUrl("assets/BRSM-Logo.png"))}" alt="BRSM" />
            <div class="brand-copy"><strong>BRSM Grower Portal</strong><span>${snapshot.role === "admin" ? "Packhouse tools" : "Grower reports"}</span></div>
          </div>
          <button class="sidebar-toggle" data-action="toggle-sidebar" aria-pressed="${collapsed ? "true" : "false"}" title="${collapsed ? "Expand sidebar" : "Minimise sidebar"}">
            <span aria-hidden="true">${collapsed ? ">" : "<"}</span>
          </button>
          <nav class="nav-section" aria-label="Primary">${navLinks}</nav>
          <div class="sidebar-note">
            <strong>Access model</strong>
            <span>Grower reports stay separated from packhouse workflow tools.</span>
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
              <button class="ghost" data-action="exit-session">Exit</button>
            </div>
          </header>
          <section class="context-strip">
            ${pill(snapshot.role === "admin" ? "Packhouse workspace" : "Grower workspace", "info")}
            ${pill(grower.displayName)}
            ${pill("2026 season")}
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
      flash = "Choose the matching path to continue.";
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
              <img class="brand-lockup" src="${h(rootUrl("assets/BRSM-Logo-Lockup.png"))}" alt="BRSM" />
              <div><strong>BRSM Grower Portal</strong><span>Guided presentation</span></div>
            </div>
            <span class="notice-chip">Start with BRSM / Packhouse</span>
            ${flash ? `<div class="result-box">${h(flash)}</div>` : ""}
          </div>
          <div class="entry-photo">
            <img src="${h(rootUrl("assets/Cherries-Stock-Images.jpg"))}" alt="" />
            <div class="entry-photo-copy">
              <h1>Publish a report, then view it as the grower.</h1>
              <p>BRSM staff select approved report files, review what is ready for publication, and release the report to the grower portal.</p>
            </div>
          </div>
          <div class="entry-actions">
            <p class="entry-choice">Choose how to continue</p>
            <button class="entry-card admin-entry" data-action="enter-admin">
              <span>Enter as BRSM / Packhouse</span>
              <strong>Review and publish reports</strong>
              <small>Start here for the guided customer presentation flow.</small>
            </button>
            <button class="entry-card grower-entry" data-action="enter-grower">
              <span>Enter as Grower</span>
              <strong>View published reports</strong>
              <small>Sign in, open the report list, and view PDFs in the portal.</small>
            </button>
            <button class="link-button" data-action="reset-session">Reset walkthrough</button>
          </div>
        </section>
      </main>
    `;
  }

  function renderGrowerLogin() {
    return `
      <main class="entry-page login-page">
        <section class="login-panel">
          <img class="brand-lockup" src="${h(rootUrl("assets/BRSM-Logo-Lockup.png"))}" alt="BRSM" />
          <span class="notice-chip">Grower access</span>
          <h1>Grower sign in</h1>
          <p>Use any username and password to continue into the guided portal.</p>
          ${flash ? `<div class="result-box">${h(flash)}</div>` : ""}
          <form id="loginForm" class="login-form">
            <label>Username
              <input name="username" autocomplete="username" required />
            </label>
            <label>Password
              <input name="password" type="password" autocomplete="current-password" required />
            </label>
            <div class="action-row">
              <button class="primary" type="submit">Continue</button>
              <button class="secondary" type="button" data-action="back-entry">Back</button>
            </div>
          </form>
        </section>
      </main>
    `;
  }

  function renderAdminDashboard() {
    return guarded("admin-dashboard", () => {
      const snapshot = service.getSnapshot();
      const reports = snapshot.reports;
      const reviewReports = reports.filter((report) => report.status === "Review");
      return shell(`
        <section class="grid metrics-grid">
          ${card("Receiving Reports", reportCount(reports, "Receiving Report", "Published"), "Published and read")}
          ${card("Preliminary Sizer Reports", reportCount(reports, "Preliminary Sizer Report", "Published"), "New for grower review")}
          ${card("Preliminary Packout Reports", reportCount(reports, "Preliminary Packout Report"), `${reportCount(reports, "Preliminary Packout Report", "Review")} awaiting publication`)}
        </section>
        <section class="two-column">
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Workflow</span><h2>Upload a new report</h2></div></div>
            <p>Select an approved PDF, assign it to the grower, then submit or publish it.</p>
            <button class="primary" data-action="open-upload">Open report workflow</button>
          </article>
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Review</span><h2>Reports requiring publication</h2></div></div>
            ${renderReviewQueue(reviewReports)}
          </article>
        </section>
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Activity</span><h2>Latest report events</h2></div></div>
          ${renderAuditList(snapshot.auditLog.slice(0, 6))}
        </section>
      `);
    });
  }

  function renderReviewQueue(reports) {
    if (!reports.length) return `<div class="empty-state">No reports are waiting for publication.</div>`;
    return `<div class="workflow-list">${reports.map((report) => {
      const grower = window.DEMO_DATA.growers.find((item) => item.id === report.growerId);
      return `
        <article class="workflow-card" data-report-id="${h(report.id)}" data-report-status="${h(report.status)}">
          <div>
            <div class="document-title">${h(report.type)}</div>
            <div class="document-meta">
              <span>${h(grower ? grower.displayName : "Grower")}</span>
              <span>${h(report.season)}</span>
              <span>${h(report.fileName || "No file selected")}</span>
            </div>
            <p>${h(report.comment || report.summary)}</p>
          </div>
          <div class="document-actions">
            ${pill(report.status, tone(report.status))}
            <button class="secondary" data-action="open-report-detail" data-id="${h(report.id)}">Preview</button>
            <button class="primary" data-action="publish-report" data-id="${h(report.id)}">Publish</button>
          </div>
        </article>
      `;
    }).join("")}</div>`;
  }

  function renderAdminUpload() {
    return guarded("admin-upload", () => {
      const snapshot = service.getSnapshot();
      const growerOptions = snapshot.growers
        .map((grower) => `<option value="${h(grower.id)}" ${grower.id === snapshot.grower.id ? "selected" : ""}>${h(grower.displayName)}</option>`)
        .join("");
      const reportTypeOptions = service.reportTypes
        .map((type) => `<option>${h(type)}</option>`)
        .join("");
      const fileOptions = (window.DEMO_DATA.reportFiles || [])
        .map((file) => `<option value="${h(file.id)}">${h(file.label)} - ${h(file.fileName)}</option>`)
        .join("");
      const reviewReports = snapshot.reports.filter((report) => report.status === "Review");
      return shell(`
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Report workflow</span><h2>Select, review, publish</h2></div></div>
          <form id="uploadForm" class="form-grid">
            <label>Report type
              <select name="type" required>${reportTypeOptions}</select>
            </label>
            <label>Grower
              <select name="growerId" required>${growerOptions}</select>
            </label>
            <label>Season
              <select name="season" required>
                <option>2026</option>
                <option>2027</option>
                <option>2028</option>
                <option>2029</option>
              </select>
            </label>
            <label>Notification
              <select name="notificationMode">
                <option>Email now</option>
                <option>Email and SMS now</option>
                <option>No notification</option>
              </select>
            </label>
            <label class="full-width">Report file
              <select name="reportFileId" required>${fileOptions}</select>
            </label>
            <label class="full-width">Comment or staff note
              <textarea name="comment" required>Ready for publication after BRSM review.</textarea>
            </label>
            <div class="full-width action-row">
              <button class="secondary" type="submit">Submit for Review</button>
              <button class="primary" type="button" data-action="publish-upload">Publish</button>
            </div>
          </form>
        </section>
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Review queue</span><h2>Reports requiring publication</h2></div></div>
          ${renderReviewQueue(reviewReports)}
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
        </tr>
      `).join("");
      return shell(`
        <section class="card">
          <div class="section-heading"><div><span class="eyebrow">Growers</span><h2>Approved list</h2></div></div>
          <div class="table-wrap">
            <table>
              <thead><tr><th>Code</th><th>Grower</th><th>Contact</th><th>Status</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </section>
      `);
    });
  }

  function renderAuditList(items) {
    if (!items.length) return `<div class="empty-state">No activity yet.</div>`;
    return `<ul class="activity-list">${items.map((item) => `<li><strong>${h(item.at)}</strong> - ${h(item.actor)}: ${h(item.action)}</li>`).join("")}</ul>`;
  }

  function renderAdminAudit() {
    return guarded("admin-audit", () => {
      const snapshot = service.getSnapshot();
      return shell(`
        <section class="two-column">
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Activity</span><h2>Report events</h2></div></div>
            ${renderAuditList(snapshot.auditLog)}
          </article>
          <article class="card">
            <div class="section-heading"><div><span class="eyebrow">Notifications</span><h2>Availability notices</h2></div></div>
            ${renderNotifications(snapshot.notifications)}
          </article>
        </section>
      `);
    });
  }

  function renderNotifications(items) {
    if (!items.length) return `<div class="empty-state">No notices have been queued.</div>`;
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
            <h2>${h(metrics.seasonYear)} season</h2>
            <p>Your BRSM report library is updated as packhouse staff publish receiving, sizing, and packout files.</p>
            <div class="hero-stats">
              ${pill(`Updated ${metrics.lastUpdated}`)}
              ${pill(`${unread} new`, unread ? "warning" : "success")}
            </div>
          </div>
          <article class="new-report-card">
            <span>New reports</span>
            <strong>${h(unread)}</strong>
            <small>${latest ? h(latest.type) : "All reports are read"}</small>
            <button class="primary" data-action="open-documents">Open my reports</button>
          </article>
        </section>
        <section class="grid metrics-grid grower-metrics">
          ${card("Bins received", metrics.receivedBins, `${metrics.receivedLbs} lbs received`)}
          ${card("Receiving Reports", reportCount(reports, "Receiving Report"), "Published")}
          ${card("Preliminary Sizer Reports", reportCount(reports, "Preliminary Sizer Report"), "Published")}
          ${card("Preliminary Packout Reports", reportCount(reports, "Preliminary Packout Report"), "Published")}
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
      return `<div class="empty-state">Reports are not available for this packhouse.</div>`;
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
            <span>Published ${h(report.publishedAt || "Pending")}</span>
            <span>v${h(report.version)}</span>
          </div>
          <p>${h(report.summary)}</p>
        </div>
        <div class="document-actions">
          ${pill(report.status, tone(report.status))}
          <button class="primary" data-action="open-report-detail" data-id="${h(report.id)}">View</button>
          ${report.fileName ? `<a class="secondary" data-action="download-report" data-id="${h(report.id)}" href="${h(reportFileUrl(report))}" download>Download</a>` : ""}
        </div>
      </article>
    `).join("")}</div>`;
  }

  function renderPdfViewer(report) {
    const pdfUrl = reportFileUrl(report);
    if (!pdfUrl) {
      return `
        <div class="report-viewer empty-state">
          <strong>Report file unavailable</strong>
          <p>Select a repo-served PDF before publishing this report.</p>
        </div>
      `;
    }
    return `
      <div class="report-viewer">
        <div class="section-heading"><div><span class="eyebrow">PDF preview</span><h2>${h(report.fileLabel || report.type)}</h2></div></div>
        <iframe title="${h(report.title)} PDF preview" src="${h(pdfUrl)}"></iframe>
        <div class="action-row">
          <a class="secondary pdf-download" href="${h(pdfUrl)}" target="_blank" rel="noopener">Open PDF</a>
          <a class="secondary pdf-download" href="${h(pdfUrl)}" download>Download PDF</a>
        </div>
      </div>
    `;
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
            <div><span>Grower</span><strong>${h(grower ? grower.displayName : "Grower")}</strong></div>
            <div><span>Season</span><strong>${h(report.season)}</strong></div>
            <div><span>Report type</span><strong>${h(report.type)}</strong></div>
            <div><span>File</span><strong>${h(report.fileName || "None selected")}</strong></div>
          </div>
          <div class="report-preview">
            <strong>Staff note</strong>
            <p>${h(report.comment || report.summary)}</p>
          </div>
          ${renderPdfViewer(report)}
          <div class="action-row">
            ${isAdmin && report.status === "Review" ? `<button class="primary" data-action="publish-report" data-id="${h(report.id)}">Publish</button>` : ""}
            ${!isAdmin ? `<button class="primary" data-action="view-report" data-id="${h(report.id)}">Record view</button>` : ""}
            <button class="secondary" data-action="${isAdmin ? "open-upload" : "open-documents"}">Back</button>
          </div>
        </section>
      `);
    });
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
      flash = `${report.type} submitted for review. Publish it from the queue to release it to the grower.`;
      render();
    }
  }

  function handleGrowerLogin(event) {
    event.preventDefault();
    service.setRole("grower");
    flash = "Signed in.";
    navigate("grower-dashboard");
  }

  function handleClick(event) {
    const target = event.target.closest("[data-action]");
    if (!target) return;
    const action = target.dataset.action;
    const id = target.dataset.id;

    if (action === "enter-grower") {
      flash = "";
      navigate("login");
    }
    if (action === "enter-admin") {
      flash = "";
      service.setRole("admin");
      navigate("admin-dashboard");
    }
    if (action === "back-entry") navigate("entry");
    if (action === "toggle-sidebar") setLocal(SIDEBAR_KEY, sidebarCollapsed() ? "false" : "true");
    if (action === "exit-session") {
      service.clearSession();
      flash = "Signed out.";
      navigate("entry");
    }
    if (action === "open-upload") navigate("admin-upload");
    if (action === "open-documents") navigate("grower-documents");
    if (action === "publish-upload") {
      const report = createFromForm("Published");
      if (report) flash = `${report.type} published and visible to the grower.`;
    }
    if (action === "send-review") {
      const report = service.sendToReview(id);
      if (report) flash = `${report.type} moved to review.`;
    }
    if (action === "publish-report") {
      const report = service.publishReport(id);
      if (report) flash = `${report.type} published and visible to the grower.`;
    }
    if (action === "open-report-detail") {
      service.setActiveReport(id);
      navigate("report-detail");
    }
    if (action === "view-report") {
      const report = service.recordView(id);
      if (report) flash = `View recorded for ${report.type}.`;
    }
    if (action === "download-report") {
      const report = service.recordDownload(id);
      if (report) flash = `Download recorded for ${report.type}.`;
    }
    if (action === "reset-session") {
      service.resetDemo();
      flash = "Presentation state reset.";
      navigate("entry");
    }
    render();
  }

  function bind() {
    const uploadForm = document.getElementById("uploadForm");
    if (uploadForm) uploadForm.addEventListener("submit", handleUpload);
    const loginForm = document.getElementById("loginForm");
    if (loginForm) loginForm.addEventListener("submit", handleGrowerLogin);
    const typeFilter = document.getElementById("typeFilter");
    if (typeFilter) typeFilter.addEventListener("change", (event) => { sessionStorage.setItem("gp_v1_type_filter", event.target.value); render(); });
    app.onclick = handleClick;
  }

  function render() {
    const current = route();
    const views = {
      entry: renderEntry,
      login: renderGrowerLogin,
      "admin-dashboard": renderAdminDashboard,
      "admin-upload": renderAdminUpload,
      "admin-growers": renderAdminGrowers,
      "admin-audit": renderAdminAudit,
      "grower-dashboard": renderGrowerDashboard,
      "grower-documents": renderGrowerDocuments,
      "report-detail": renderReportDetail
    };
    app.innerHTML = (views[current] || renderEntry)();
    bind();
    window.scrollTo(0, 0);
  }

  window.addEventListener("hashchange", render);
  window.addEventListener("popstate", render);
  render();
})();
