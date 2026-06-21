window.DEMO_DATA = {
  organisations: [
    {
      id: "brsm",
      name: "BRSM Packhouse",
      slug: "brsm",
      enabledFeatures: {
        documents: true,
        bin_receipts: true,
        defect_loads: true,
        preliminary_sizer: true,
        preliminary_packout: true,
        sms_alerts: true,
        mcp_ingestion: true
      }
    }
  ],
  growers: [
    {
      id: "grower-north-ridge",
      organisationId: "brsm",
      growerCode: "BRSM-001",
      displayName: "North Ridge Orchard",
      contact: "Operations contact",
      onboardingStatus: "Active",
      alertPreference: "Send on publish"
    }
  ],
  metrics: {
    "grower-north-ridge": {
      seasonYear: "2026",
      receivedBins: 312,
      receivedLbs: "187,200",
      lastUpdated: "2026-06-18"
    }
  },
  reportFiles: [
    {
      id: "receiving-2026",
      type: "Receiving Report",
      label: "BRSM Receiving Report 2026",
      fileName: "brsm-receiving-report-2026.pdf"
    },
    {
      id: "sizer-2026",
      type: "Preliminary Sizer Report",
      label: "BRSM Preliminary Sizer Report 2026",
      fileName: "brsm-preliminary-sizer-report-2026.pdf"
    },
    {
      id: "packout-2026",
      type: "Preliminary Packout Report",
      label: "BRSM Preliminary Packout Report 2026",
      fileName: "brsm-preliminary-packout-report-2026.pdf"
    }
  ],
  reports: [
    {
      id: "report-receiving-read",
      organisationId: "brsm",
      growerId: "grower-north-ridge",
      title: "Receiving Report - 2026",
      type: "Receiving Report",
      season: "2026",
      publishedAt: "2026-06-17 09:15",
      createdAt: "2026-06-17 08:55",
      version: 1,
      status: "Published",
      unread: false,
      comment: "Receiving file prepared and viewed by the grower.",
      summary: "Bins received and intake totals for the 2026 season.",
      fileName: "brsm-receiving-report-2026.pdf",
      fileLabel: "BRSM Receiving Report 2026",
      notificationMode: "Email now"
    },
    {
      id: "report-sizer-new",
      organisationId: "brsm",
      growerId: "grower-north-ridge",
      title: "Preliminary Sizer Report - 2026",
      type: "Preliminary Sizer Report",
      season: "2026",
      publishedAt: "2026-06-18 10:20",
      createdAt: "2026-06-18 09:50",
      version: 1,
      status: "Published",
      unread: true,
      comment: "Sizer results ready for grower review.",
      summary: "Preliminary size profile and lot-level receiving context.",
      fileName: "brsm-preliminary-sizer-report-2026.pdf",
      fileLabel: "BRSM Preliminary Sizer Report 2026",
      notificationMode: "Email now"
    },
    {
      id: "report-packout-review",
      organisationId: "brsm",
      growerId: "grower-north-ridge",
      title: "Preliminary Packout Report - 2026",
      type: "Preliminary Packout Report",
      season: "2026",
      publishedAt: "",
      createdAt: "2026-06-18 14:05",
      version: 1,
      status: "Review",
      unread: true,
      comment: "Ready for BRSM approval before grower release.",
      summary: "Preliminary packout detail prepared for publication.",
      fileName: "brsm-preliminary-packout-report-2026.pdf",
      fileLabel: "BRSM Preliminary Packout Report 2026",
      notificationMode: "Email and SMS now"
    }
  ],
  activity: [
    {
      id: "audit-seed-1",
      at: "2026-06-17 08:55",
      actor: "BRSM operations",
      action: "Prepared Receiving Report for North Ridge Orchard"
    },
    {
      id: "audit-seed-2",
      at: "2026-06-17 09:15",
      actor: "BRSM operations",
      action: "Published Receiving Report for North Ridge Orchard"
    },
    {
      id: "audit-seed-3",
      at: "2026-06-17 10:05",
      actor: "North Ridge Orchard",
      action: "Viewed Receiving Report"
    },
    {
      id: "audit-seed-4",
      at: "2026-06-18 09:50",
      actor: "BRSM operations",
      action: "Submitted Preliminary Sizer Report for review"
    },
    {
      id: "audit-seed-5",
      at: "2026-06-18 10:20",
      actor: "BRSM operations",
      action: "Published Preliminary Sizer Report for North Ridge Orchard"
    },
    {
      id: "audit-seed-6",
      at: "2026-06-18 14:05",
      actor: "BRSM operations",
      action: "Submitted Preliminary Packout Report for review"
    }
  ]
};
