window.DEMO_DATA = {
  organisations: [
    {
      id: "big-red-demo",
      name: "Big Red Demo Packhouse",
      slug: "big-red-demo",
      enabledFeatures: {
        documents: true,
        bin_receipts: true,
        defect_loads: true,
        preliminary_packout: true,
        final_packout: true,
        pack_days_dashboard: true,
        ytd_reports: false,
        sms_alerts: false,
        mcp_ingestion: false
      }
    },
    {
      id: "smiling-monkey-demo",
      name: "Smiling Monkey Demo Packhouse",
      slug: "smiling-monkey-demo",
      enabledFeatures: {
        documents: true,
        bin_receipts: true,
        defect_loads: false,
        preliminary_packout: true,
        final_packout: true,
        pack_days_dashboard: true,
        ytd_reports: true,
        sms_alerts: true,
        mcp_ingestion: false
      }
    }
  ],
  growers: [
    {
      id: "grower-north-ridge",
      organisationId: "big-red-demo",
      growerCode: "DEMO-BR-001",
      displayName: "North Ridge Orchard",
      contact: "Demo Grower Owner",
      onboardingStatus: "Active",
      alertPreference: "Email immediately"
    },
    {
      id: "grower-coastal-block",
      organisationId: "big-red-demo",
      growerCode: "DEMO-BR-002",
      displayName: "Coastal Block Partnership",
      contact: "Demo Operations Contact",
      onboardingStatus: "Invite sent",
      alertPreference: "Daily digest"
    },
    {
      id: "grower-valley-view",
      organisationId: "smiling-monkey-demo",
      growerCode: "DEMO-SM-001",
      displayName: "Valley View Produce",
      contact: "Demo Produce Manager",
      onboardingStatus: "Active",
      alertPreference: "Email and SMS"
    }
  ],
  metrics: {
    "grower-north-ridge": {
      season: "2026 Demo Season",
      packDays: 8,
      receiptedBins: 312,
      defectLoads: 2,
      preliminaryPackouts: 4,
      finalPackouts: 3,
      ytdReports: 1,
      marketablePercent: 87.4,
      lastUpdated: "2026-06-18"
    },
    "grower-coastal-block": {
      season: "2026 Demo Season",
      packDays: 3,
      receiptedBins: 126,
      defectLoads: 1,
      preliminaryPackouts: 2,
      finalPackouts: 1,
      ytdReports: 0,
      marketablePercent: 82.1,
      lastUpdated: "2026-06-17"
    },
    "grower-valley-view": {
      season: "2026 Demo Season",
      packDays: 5,
      receiptedBins: 204,
      defectLoads: 0,
      preliminaryPackouts: 3,
      finalPackouts: 2,
      ytdReports: 1,
      marketablePercent: 90.2,
      lastUpdated: "2026-06-16"
    }
  },
  reports: [
    {
      id: "report-001",
      organisationId: "big-red-demo",
      growerId: "grower-north-ridge",
      title: "Final Packout Report - Pack Day 08",
      type: "Final Packout",
      season: "2026 Demo Season",
      packDate: "2026-06-18",
      reportPeriod: "Pack Day 08",
      publishedAt: "2026-06-18 14:40",
      createdAt: "2026-06-18 13:10",
      version: 1,
      status: "Published",
      unread: true,
      summary: "Demo final packout summary with marketable percentage and packed tray equivalent.",
      placeholderFile: "demo-final-packout-report.pdf",
      notificationMode: "Email immediately"
    },
    {
      id: "report-002",
      organisationId: "big-red-demo",
      growerId: "grower-north-ridge",
      title: "Defect Load Notice - Load 18",
      type: "Defect Load",
      season: "2026 Demo Season",
      packDate: "2026-06-17",
      reportPeriod: "Load 18",
      publishedAt: "2026-06-17 09:15",
      createdAt: "2026-06-17 08:55",
      version: 1,
      status: "Published",
      unread: true,
      summary: "Demo notice showing defect load workflow. No real fruit quality data is included.",
      placeholderFile: "demo-defect-load-notice.pdf",
      notificationMode: "Email immediately"
    },
    {
      id: "report-003",
      organisationId: "big-red-demo",
      growerId: "grower-north-ridge",
      title: "Bin Receipt Summary - Week 24",
      type: "Bin Receipt",
      season: "2026 Demo Season",
      packDate: "2026-06-14",
      reportPeriod: "Week 24",
      publishedAt: "2026-06-14 16:10",
      createdAt: "2026-06-14 15:30",
      version: 2,
      status: "Published",
      unread: false,
      summary: "Receipted bin count summary for the demo grower.",
      placeholderFile: "demo-bin-receipt-summary.pdf",
      notificationMode: "Daily digest"
    },
    {
      id: "report-004",
      organisationId: "big-red-demo",
      growerId: "grower-coastal-block",
      title: "Preliminary Packout - Pack Day 03",
      type: "Preliminary Packout",
      season: "2026 Demo Season",
      packDate: "2026-06-16",
      reportPeriod: "Pack Day 03",
      publishedAt: "2026-06-16 13:25",
      createdAt: "2026-06-16 12:50",
      version: 1,
      status: "Published",
      unread: true,
      summary: "Preliminary packout information for a different demo grower.",
      placeholderFile: "demo-preliminary-packout.pdf",
      notificationMode: "Daily digest"
    },
    {
      id: "report-005",
      organisationId: "smiling-monkey-demo",
      growerId: "grower-valley-view",
      title: "YTD Packout Dashboard Export",
      type: "YTD Summary",
      season: "2026 Demo Season",
      packDate: "2026-06-16",
      reportPeriod: "YTD",
      publishedAt: "2026-06-16 10:05",
      createdAt: "2026-06-16 09:20",
      version: 1,
      status: "Published",
      unread: false,
      summary: "YTD summary export for Smiling Monkey demo organisation.",
      placeholderFile: "demo-ytd-summary.pdf",
      notificationMode: "Email and SMS"
    }
  ],
  activity: [
    {
      id: "audit-seed-1",
      at: "2026-06-18 14:40",
      actor: "Demo admin",
      action: "Published Final Packout Report for North Ridge Orchard"
    },
    {
      id: "audit-seed-2",
      at: "2026-06-18 15:05",
      actor: "Demo grower",
      action: "Viewed Bin Receipt Summary"
    },
    {
      id: "audit-seed-3",
      at: "2026-06-18 15:30",
      actor: "System",
      action: "Simulated email notification queued without report details"
    }
  ]
};
