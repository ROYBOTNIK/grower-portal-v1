(function (root) {
  const STORAGE_KEY = "gp_v1_demo_state";
  const FEATURE_KEYS = [
    "documents",
    "bin_receipts",
    "defect_loads",
    "preliminary_packout",
    "final_packout",
    "pack_days_dashboard",
    "ytd_reports",
    "sms_alerts",
    "mcp_ingestion"
  ];
  const STATUS = ["Draft", "Review", "Published"];
  const TYPE_FEATURE = {
    "Bin Receipt": "bin_receipts",
    "Defect Load": "defect_loads",
    "Preliminary Packout": "preliminary_packout",
    "Final Packout": "final_packout",
    "YTD Summary": "ytd_reports"
  };

  function createMemoryStorage(initial = {}) {
    const store = { ...initial };
    return {
      getItem(key) {
        return Object.prototype.hasOwnProperty.call(store, key) ? store[key] : null;
      },
      setItem(key, value) {
        store[key] = String(value);
      },
      removeItem(key) {
        delete store[key];
      }
    };
  }

  function clean(value, fallback = "") {
    const text = String(value || "").trim();
    return text || fallback;
  }

  function stamp(date) {
    return date.toISOString().slice(0, 16).replace("T", " ");
  }

  function defaultState(data) {
    const org = data.organisations[0];
    const grower = data.growers.find((item) => item.organisationId === org.id) || data.growers[0];
    return {
      role: "",
      organisationId: org.id,
      growerId: grower.id,
      activeReportId: data.reports[0] ? data.reports[0].id : "",
      featureOverrides: {},
      reports: [],
      auditLog: data.activity || [],
      notifications: []
    };
  }

  function createPortalService(data, options = {}) {
    const storage = options.storage || root.localStorage || createMemoryStorage();
    const now = options.now || (() => new Date());
    const idFactory = options.idFactory || (() => `demo-report-${Date.now()}-${Math.random().toString(16).slice(2)}`);
    let state = readState();

    function readState() {
      const base = defaultState(data);
      try {
        const saved = JSON.parse(storage.getItem(STORAGE_KEY) || "{}");
        return { ...base, ...saved };
      } catch (_error) {
        return base;
      }
    }

    function persist() {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
    }

    function organisation() {
      return data.organisations.find((item) => item.id === state.organisationId) || data.organisations[0];
    }

    function growersForOrg(orgId = organisation().id) {
      return data.growers.filter((grower) => grower.organisationId === orgId);
    }

    function activeGrower() {
      return data.growers.find((grower) => grower.id === state.growerId) || growersForOrg()[0] || data.growers[0];
    }

    function allReports() {
      return [...data.reports, ...state.reports].filter((report) => report.organisationId === organisation().id);
    }

    function getReport(id) {
      return allReports().find((report) => report.id === id) || null;
    }

    function typeFeature(report) {
      return TYPE_FEATURE[report.type] || "documents";
    }

    function featureEnabled(key) {
      const overrideKey = `${organisation().id}:${key}`;
      if (Object.prototype.hasOwnProperty.call(state.featureOverrides, overrideKey)) {
        return state.featureOverrides[overrideKey];
      }
      return Boolean(organisation().enabledFeatures[key]);
    }

    function reportVisibleToGrower(report, growerId = activeGrower().id) {
      return (
        report &&
        report.organisationId === organisation().id &&
        report.growerId === growerId &&
        report.status === "Published" &&
        featureEnabled("documents") &&
        featureEnabled(typeFeature(report))
      );
    }

    function addAudit(action, actor = state.role === "admin" ? "Demo admin" : activeGrower().displayName) {
      const item = {
        id: `audit-${Date.now()}-${state.auditLog.length}`,
        at: stamp(now()),
        actor,
        action
      };
      state.auditLog = [item, ...state.auditLog].slice(0, 30);
      return item;
    }

    function addNotification(report, channel, status = "simulated") {
      const grower = data.growers.find((item) => item.id === report.growerId) || activeGrower();
      const item = {
        id: `notice-${Date.now()}-${state.notifications.length}`,
        at: stamp(now()),
        channel,
        status,
        growerId: grower.id,
        reportId: report.id,
        body: "A new Grower Portal report is available. Sign in to view details."
      };
      state.notifications = [item, ...state.notifications].slice(0, 20);
      return item;
    }

    function reportFromInput(input, status) {
      const grower = data.growers.find((item) => item.id === input.growerId) || growersForOrg()[0];
      const safeStatus = STATUS.includes(status) ? status : "Draft";
      const createdAt = stamp(now());
      return {
        id: idFactory(),
        organisationId: organisation().id,
        growerId: grower.id,
        title: clean(input.title, "Untitled demo report"),
        type: clean(input.type, "Final Packout"),
        season: clean(input.season, "2026 Demo Season"),
        packDate: clean(input.packDate, "2026-06-19"),
        reportPeriod: clean(input.reportPeriod, "Current demo period"),
        createdAt,
        updatedAt: createdAt,
        publishedAt: safeStatus === "Published" ? createdAt : "",
        version: 1,
        status: safeStatus,
        unread: safeStatus === "Published",
        summary: clean(input.summary, "Browser-only mock report. No real grower data is included."),
        placeholderFile: clean(input.placeholderFile, "mock-report-placeholder.pdf"),
        notificationMode: clean(input.notificationMode, "Email immediately")
      };
    }

    function createReport(input, status = "Draft") {
      const report = reportFromInput(input, status);
      state.reports = [report, ...state.reports];
      state.activeReportId = report.id;
      addAudit(`${report.status} report created for ${activeGrowerName(report.growerId)}`);
      if (report.status === "Published") simulateNotification(report);
      persist();
      return report;
    }

    function updateReport(id, updates) {
      const index = state.reports.findIndex((report) => report.id === id);
      if (index === -1) return null;
      const report = { ...state.reports[index], ...updates, updatedAt: stamp(now()) };
      state.reports.splice(index, 1, report);
      state.activeReportId = report.id;
      return report;
    }

    function sendToReview(id) {
      const report = updateReport(id, { status: "Review" });
      if (!report) return null;
      addAudit(`Report sent to review for ${activeGrowerName(report.growerId)}`);
      persist();
      return report;
    }

    function publishReport(id) {
      const report = updateReport(id, {
        status: "Published",
        publishedAt: stamp(now()),
        unread: true
      });
      if (!report) return null;
      state.growerId = report.growerId;
      addAudit(`Published ${report.title} for ${activeGrowerName(report.growerId)}`);
      simulateNotification(report);
      persist();
      return report;
    }

    function simulateNotification(report) {
      if (report.notificationMode === "No notification") return [];
      const notices = [addNotification(report, "email")];
      if (report.notificationMode.includes("SMS")) {
        notices.push(addNotification(report, "sms", featureEnabled("sms_alerts") ? "simulated" : "blocked - sms flag off"));
      }
      addAudit("Simulated notification queued without sensitive report details", "System");
      return notices;
    }

    function activeGrowerName(growerId) {
      const grower = data.growers.find((item) => item.id === growerId);
      return grower ? grower.displayName : "demo grower";
    }

    function requiredRole(route) {
      if (route.startsWith("admin-")) return "admin";
      if (route.startsWith("grower-")) return "grower";
      if (route === "report-detail") return state.role || "signed-in";
      return "";
    }

    function canAccessRoute(route, role = state.role) {
      const required = requiredRole(route);
      if (!required) return true;
      if (required === "signed-in") return role === "admin" || role === "grower";
      return role === required;
    }

    function getNavigation() {
      const admin = [
        ["admin-dashboard", "Admin dashboard"],
        ["admin-upload", "Upload workflow"],
        ["admin-growers", "Growers"],
        ["admin-feature-flags", "Feature flags"],
        ["admin-audit", "Audit log"]
      ];
      const grower = [
        ["grower-dashboard", "Grower dashboard"],
        ["grower-documents", "Document library"]
      ];
      if (state.role === "admin") return admin;
      if (state.role === "grower") return grower;
      return [];
    }

    return {
      featureKeys: FEATURE_KEYS,
      reportTypes: Object.keys(TYPE_FEATURE),
      getSnapshot() {
        return {
          ...state,
          organisation: organisation(),
          grower: activeGrower(),
          growers: growersForOrg(),
          reports: allReports(),
          auditLog: state.auditLog,
          notifications: state.notifications
        };
      },
      getNavigation,
      canAccessRoute,
      setRole(role) {
        state.role = role === "admin" ? "admin" : "grower";
        persist();
      },
      clearSession() {
        state.role = "";
        persist();
      },
      setOrganisation(id) {
        state.organisationId = id;
        const firstGrower = growersForOrg(id)[0];
        if (firstGrower) state.growerId = firstGrower.id;
        persist();
      },
      setGrower(id) {
        const grower = data.growers.find((item) => item.id === id);
        if (grower) {
          state.growerId = grower.id;
          state.organisationId = grower.organisationId;
        }
        persist();
      },
      setActiveReport(id) {
        state.activeReportId = id;
        persist();
      },
      featureEnabled,
      setFeature(key, enabled) {
        if (!FEATURE_KEYS.includes(key)) return;
        state.featureOverrides[`${organisation().id}:${key}`] = Boolean(enabled);
        addAudit(`Feature flag ${key} set to ${enabled ? "on" : "off"}`);
        persist();
      },
      listReports: allReports,
      listGrowerReports(growerId = activeGrower().id) {
        return allReports().filter((report) => reportVisibleToGrower(report, growerId));
      },
      getReport,
      createReport,
      sendToReview,
      publishReport,
      recordView(id) {
        const report = getReport(id);
        if (!report || !reportVisibleToGrower(report, activeGrower().id)) return null;
        addAudit(`Viewed ${report.title}`, activeGrowerName(report.growerId));
        persist();
        return report;
      },
      recordDownload(id) {
        const report = getReport(id);
        if (!report || !reportVisibleToGrower(report, activeGrower().id)) return null;
        addAudit(`Simulated authenticated download for ${report.title}`, activeGrowerName(report.growerId));
        persist();
        return report;
      },
      requestAlert() {
        const grower = activeGrower();
        const report = {
          id: "preference-request",
          growerId: grower.id
        };
        const notices = [
          {
            id: `notice-${Date.now()}-preference`,
            at: stamp(now()),
            channel: featureEnabled("sms_alerts") ? "email + sms" : "email",
            status: "simulated",
            growerId: grower.id,
            reportId: report.id,
            body: "Alert preference update requested. No report details are sent."
          }
        ];
        state.notifications = [...notices, ...state.notifications].slice(0, 20);
        addAudit(`Alert preference request captured for ${grower.displayName}`, grower.displayName);
        persist();
        return notices[0];
      },
      resetDemo() {
        storage.removeItem(STORAGE_KEY);
        state = defaultState(data);
        persist();
      },
      createMemoryStorage
    };
  }

  root.GP_FEATURE_KEYS = FEATURE_KEYS;
  root.createPortalService = createPortalService;
  root.createMemoryStorage = createMemoryStorage;
})(typeof window !== "undefined" ? window : globalThis);
