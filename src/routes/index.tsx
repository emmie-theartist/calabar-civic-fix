import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  CircleAlert,
  ClipboardList,
  Clock3,
  Droplets,
  Gauge,
  Layers3,
  LayoutDashboard,
  MapPin,
  Radio,
  ShieldCheck,
  Sparkles,
  TriangleAlert,
  Waves,
  Zap,
} from "lucide-react";

import {
  readReports,
  SAMPLE_REPORTS,
  updateReportStatus,
  type CivicReport,
  type PriorityTier,
  type ReportStatus,
} from "@/lib/civicfix-storage";

type ActiveTab = "report" | "dispatch";
type PriorityFilter = "All" | "CRITICAL" | "HIGH" | "MEDIUM";

const REPORT_SAMPLES = [
  {
    label: "Marian Road drainage",
    description: "Gutter don block full near Marian Market junction, water dey enter road",
    landmark: "Marian Road by Effio-Ette Junction, Calabar",
  },
  {
    label: "Goldie Street cable",
    description: "High tension wire don fall near transformer for Goldie, spark dey comot",
    landmark: "Goldie Street, Calabar South",
  },
  {
    label: "Highway pothole",
    description: "Big pothole crater don spoil two motor tire along highway",
    landmark: "Murtala Mohammed Highway by Highway Junction",
  },
];

const FILTERS: PriorityFilter[] = ["All", "CRITICAL", "HIGH", "MEDIUM"];

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CivicFix AI — Calabar civic response demo" },
      {
        name: "description",
        content: "Report civic infrastructure issues and explore a sample agency dispatch board for Calabar, Cross River State.",
      },
      { property: "og:title", content: "CivicFix AI — Calabar civic response demo" },
      {
        property: "og:description",
        content: "A mobile-first civic reporting and dispatch demo designed for My Cross River.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [activeTab, setActiveTab] = useState<ActiveTab>("report");
  const [reports, setReports] = useState<CivicReport[]>(SAMPLE_REPORTS);
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>("All");
  const [description, setDescription] = useState("");
  const [landmark, setLandmark] = useState("");
  const [analysisNotice, setAnalysisNotice] = useState("");
  const [statusNotice, setStatusNotice] = useState("");

  useEffect(() => {
    setReports(readReports());
  }, []);

  const filteredReports = reports.filter(
    (report) => priorityFilter === "All" || report.priorityTier === priorityFilter,
  );
  const criticalCount = reports.filter((report) => report.priorityTier === "CRITICAL").length;
  const duplicateCount = new Set(
    reports.filter((report) => report.isDuplicateCluster).map((report) => report.clusterLabel),
  ).size;
  const averageConfidence = reports.length
    ? Math.round((reports.reduce((total, report) => total + report.confidenceScore, 0) / reports.length) * 100)
    : 0;
  const illustrativeReport = SAMPLE_REPORTS.find((report) => report.id === "sample-marian-drainage");

  function fillSample(sample: (typeof REPORT_SAMPLES)[number]) {
    setDescription(sample.description);
    setLandmark(sample.landmark);
    setAnalysisNotice("");
  }

  function handleAnalyze(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAnalysisNotice(
      "Demo only: Llama AI is not connected yet. Nothing was analyzed or saved; the work-order card is illustrative sample data.",
    );
  }

  function handleStatusChange(id: string, value: string) {
    if (value !== "Pending" && value !== "Dispatched" && value !== "Resolved") return;
    const result = updateReportStatus(id, value as ReportStatus);
    setReports(result.reports);
    setStatusNotice(
      result.persisted
        ? "Status saved in this browser only; it was not sent to an agency."
        : "Status changed in this view, but browser storage is unavailable.",
    );
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="brand-lockup" aria-label="CivicFix AI">
            <div className="wordmark">CivicFix<span>AI</span></div>
            <div className="brand-caption">CROSS RIVER · CALABAR</div>
          </div>
          <div className="integration-badge">
            <span className="integration-dot" aria-hidden="true" />
            <span>My Cross River module</span>
            <span className="badge-divider" aria-hidden="true" />
            <strong>AI not connected</strong>
          </div>
        </div>
      </header>

      <main className="page-shell">
        <section className="intro-row">
          <div className="intro-copy">
            <div className="eyebrow"><span className="eyebrow-rule" />CROSS RIVER STATE <span className="eyebrow-divider">/</span> CALABAR</div>
            <h1>From street-level report to <em>clear next action.</em></h1>
            <p>Surface the issues affecting your neighbourhood and keep the next response in view.</p>
          </div>
          <div className="environment-card">
            <div className="environment-top"><Radio size={15} strokeWidth={2.2} /><span>DEMO ENVIRONMENT</span></div>
            <p>Sample reports only</p>
            <span className="environment-subtitle">Not connected to an agency</span>
          </div>
        </section>

        <nav className="view-tabs" role="tablist" aria-label="CivicFix views">
          <button
            aria-controls="citizen-panel"
            aria-selected={activeTab === "report"}
            className={`view-tab${activeTab === "report" ? " is-active" : ""}`}
            id="citizen-tab"
            onClick={() => setActiveTab("report")}
            role="tab"
            type="button"
          >
            <ClipboardList size={17} />
            <span>Citizen Report</span>
          </button>
          <button
            aria-controls="dispatch-panel"
            aria-selected={activeTab === "dispatch"}
            className={`view-tab${activeTab === "dispatch" ? " is-active" : ""}`}
            id="dispatch-tab"
            onClick={() => setActiveTab("dispatch")}
            role="tab"
            type="button"
          >
            <LayoutDashboard size={17} />
            <span>Agency Dispatch Board</span>
            <span className="tab-count">{reports.length}</span>
          </button>
        </nav>

        {activeTab === "report" ? (
          <section aria-labelledby="citizen-tab" className="tab-panel" id="citizen-panel" role="tabpanel">
            <div className="report-layout">
              <section className="surface-card report-form-card">
                <div className="section-heading">
                  <div className="section-index">01</div>
                  <div>
                    <div className="section-kicker">CITIZEN INTAKE</div>
                    <h2>Describe what’s happening</h2>
                    <p>English and Nigerian Pidgin are both welcome.</p>
                  </div>
                </div>

                <div className="sample-block">
                  <div className="field-caption"><span>TRY A SAMPLE REPORT</span><span>Tap to fill the form</span></div>
                  <div className="sample-list">
                    {REPORT_SAMPLES.map((sample, index) => (
                      <button className="sample-button" key={sample.label} onClick={() => fillSample(sample)} type="button">
                        <span className="sample-index">0{index + 1}</span>
                        <span className="sample-name">{sample.label}</span>
                        <ArrowRight aria-hidden="true" size={15} />
                      </button>
                    ))}
                  </div>
                </div>

                <form className="report-form" onSubmit={handleAnalyze}>
                  <label className="form-label" htmlFor="issue-description">
                    What is the issue?
                    <span>Describe the hazard or infrastructure problem</span>
                  </label>
                  <textarea
                    id="issue-description"
                    onChange={(event) => setDescription(event.currentTarget.value)}
                    placeholder="Example: Gutter don block and water dey enter the road…"
                    required
                    rows={4}
                    value={description}
                  />
                  <label className="form-label landmark-label" htmlFor="issue-landmark">
                    Where is it?
                    <span>Use a street, junction, market, or nearby landmark</span>
                  </label>
                  <div className="input-with-icon">
                    <MapPin aria-hidden="true" size={17} />
                    <input
                      id="issue-landmark"
                      onChange={(event) => setLandmark(event.currentTarget.value)}
                      placeholder="e.g. Marian Road by Effio-Ette Junction"
                      required
                      value={landmark}
                    />
                  </div>
                  <button className="primary-action" type="submit">
                    <span>Analyze &amp; Route with Llama AI</span>
                    <ArrowRight aria-hidden="true" size={18} />
                  </button>
                  <p className="form-footnote"><ShieldCheck aria-hidden="true" size={14} /> Demo preview only — no report will be sent or stored.</p>
                  {analysisNotice ? <div className="inline-notice" role="alert">{analysisNotice}</div> : null}
                </form>
              </section>

              <section className="surface-card work-order-card">
                <div className="work-order-header">
                  <div>
                    <div className="section-kicker">TRIAGE WORK ORDER</div>
                    <h2>Example result</h2>
                  </div>
                  <span className="example-tag"><Sparkles size={13} /> ILLUSTRATIVE</span>
                </div>
                {illustrativeReport ? <WorkOrder report={illustrativeReport} /> : null}
                <div className="work-order-disclaimer">
                  <CircleAlert aria-hidden="true" size={15} />
                  <span>Example data only. This is not a live AI result or an agency dispatch.</span>
                </div>
              </section>
            </div>

            <div className="privacy-strip">
              <div className="privacy-icon"><ShieldCheck size={17} /></div>
              <p><strong>Built for a connected city.</strong> In this preview, sample data stays in this browser and is not shared with My Cross River or any agency.</p>
              <span className="privacy-status">FRONTEND DEMO</span>
            </div>
          </section>
        ) : (
          <section aria-labelledby="dispatch-tab" className="tab-panel dispatch-panel" id="dispatch-panel" role="tabpanel">
            <div className="dispatch-heading">
              <div>
                <div className="section-kicker">OPERATIONS OVERVIEW</div>
                <h2>Agency dispatch board</h2>
                <p>Five illustrative reports across Calabar. Status edits stay in this browser.</p>
              </div>
              <div className="board-live-label"><span className="offline-dot" />LOCAL SAMPLE QUEUE</div>
            </div>

            <div className="metrics-grid">
              <MetricCard icon={<ClipboardList size={18} />} label="Total Reports" value={reports.length.toString()} note="Sample incidents" tone="mint" />
              <MetricCard icon={<TriangleAlert size={18} />} label="Critical Hazards" value={criticalCount.toString()} note="Needs urgent attention" tone="coral" />
              <MetricCard icon={<Layers3 size={18} />} label="Duplicate Clusters" value={duplicateCount.toString()} note="Illustrative matches" tone="violet" />
              <MetricCard icon={<Gauge size={18} />} label="Avg AI Confidence" value={`${averageConfidence}%`} note="Sample scoring only" tone="blue" />
            </div>

            <section className="queue-section" aria-label="Sample reports">
              <div className="queue-toolbar">
                <div className="queue-title">
                  <h3>Incoming reports</h3>
                  <span>{filteredReports.length} shown</span>
                </div>
                <div className="filter-group" aria-label="Filter by priority">
                  {FILTERS.map((filter) => (
                    <button
                      aria-pressed={priorityFilter === filter}
                      className={`filter-button${priorityFilter === filter ? " is-selected" : ""}`}
                      key={filter}
                      onClick={() => setPriorityFilter(filter)}
                      type="button"
                    >
                      {filter === "All" ? "All priorities" : filter}
                    </button>
                  ))}
                </div>
              </div>

              {statusNotice ? <p aria-live="polite" className="status-notice">{statusNotice}</p> : null}

              <div className="report-list">
                {filteredReports.map((report) => (
                  <DispatchReportCard key={report.id} onStatusChange={handleStatusChange} report={report} />
                ))}
                {filteredReports.length === 0 ? (
                  <div className="empty-queue"><CheckCircle2 size={20} /><span>No sample reports at this priority.</span></div>
                ) : null}
              </div>
            </section>
          </section>
        )}

        <footer className="page-footer">
          <span>CIVICFIX AI <i /> MY CROSS RIVER CONCEPT</span>
          <span>Demo data · not connected to live services</span>
        </footer>
      </main>
    </div>
  );
}

function WorkOrder({ report }: { report: CivicReport }) {
  return (
    <div className="work-order-content">
      <div className="order-summary">
        <div>
          <div className="issue-type"><CategoryIcon category={report.issueCategory} />{report.issueCategory}</div>
          <h3>{report.clusterLabel}</h3>
          <p className="order-landmark"><MapPin size={14} />{report.landmark}</p>
        </div>
        <div className={`priority-score priority--${report.priorityTier.toLowerCase()}`}>
          <span>{report.priorityTier}</span>
          <strong>{report.severityScore}<small>/10</small></strong>
          <em>SEVERITY</em>
        </div>
      </div>

      <div className="severity-track" aria-label={`Severity ${report.severityScore} out of 10`}>
        <span style={{ width: `${report.severityScore * 10}%` }} />
      </div>

      {report.isDuplicateCluster ? (
        <div className="duplicate-alert">
          <Layers3 aria-hidden="true" size={17} />
          <div><strong>Possible duplicate cluster</strong><span>Related reports grouped around this landmark.</span></div>
          <span className="match-pill">MATCH</span>
        </div>
      ) : null}

      <div className="order-details">
        <div className="order-detail-block">
          <div className="detail-label"><ShieldCheck size={14} />ASSIGNED AGENCY</div>
          <p>{report.assignedAgency}</p>
        </div>
        <div className="order-detail-block">
          <div className="detail-label"><TriangleAlert size={14} />HAZARD REASONING</div>
          <p>{report.hazardReasoning}</p>
        </div>
        <div className="order-detail-block recommendation-block">
          <div className="detail-label"><ArrowRight size={14} />RECOMMENDED ACTION</div>
          <p>{report.recommendedAction}</p>
        </div>
      </div>

      <div className="confidence-row">
        <span>Illustrative confidence</span>
        <strong>{Math.round(report.confidenceScore * 100)}%</strong>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  note,
  tone,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  note: string;
  tone: "mint" | "coral" | "violet" | "blue";
}) {
  return (
    <article className={`metric-card metric--${tone}`}>
      <div className="metric-topline"><span className="metric-icon">{icon}</span><span className="metric-note">{note}</span></div>
      <strong className="metric-value">{value}</strong>
      <span className="metric-label">{label}</span>
    </article>
  );
}

function DispatchReportCard({ report, onStatusChange }: { report: CivicReport; onStatusChange: (id: string, value: string) => void }) {
  return (
    <article className="dispatch-card">
      <div className="dispatch-card-main">
        <div className="dispatch-card-topline">
          <span className="issue-type"><CategoryIcon category={report.issueCategory} />{report.issueCategory}</span>
          <span className={`priority-badge priority--${report.priorityTier.toLowerCase()}`}>{report.priorityTier}</span>
          <span className="report-time"><Clock3 size={13} />{formatCreatedAt(report.createdAt)}</span>
        </div>
        <h3>{report.clusterLabel}</h3>
        <p className="dispatch-description">{report.description}</p>
        <div className="dispatch-landmark"><MapPin size={14} />{report.landmark}</div>
        <div className="dispatch-details">
          <div><span>ASSIGNED AGENCY</span><strong>{report.assignedAgency}</strong></div>
          <div><span>RECOMMENDED ACTION</span><strong>{report.recommendedAction}</strong></div>
        </div>
        <div className="dispatch-card-bottom">
          {report.isDuplicateCluster ? <span className="cluster-chip"><Layers3 size={13} />{report.clusterLabel}</span> : <span className="no-cluster-chip">No duplicate match</span>}
          <span className="confidence-mini"><Activity size={13} />{Math.round(report.confidenceScore * 100)}% sample confidence</span>
        </div>
      </div>
      <label className="status-control">
        <span>HUMAN REVIEW STATUS</span>
        <span className={`status-select-wrap status--${report.status.toLowerCase()}`}>
          <select aria-label={`Status for ${report.clusterLabel}`} onChange={(event) => onStatusChange(report.id, event.currentTarget.value)} value={report.status}>
            <option value="Pending">Pending</option>
            <option value="Dispatched">Dispatched</option>
            <option value="Resolved">Resolved</option>
          </select>
        </span>
        <small>Saved in this browser only</small>
      </label>
    </article>
  );
}

function CategoryIcon({ category }: { category: string }) {
  if (category === "Drainage & Flooding") return <Droplets aria-hidden="true" size={15} />;
  if (category === "Power & Electrical") return <Zap aria-hidden="true" size={15} />;
  if (category === "Road & Pothole") return <Activity aria-hidden="true" size={15} />;
  if (category === "Water Supply") return <Waves aria-hidden="true" size={15} />;
  if (category === "Waste & Sanitation") return <Sparkles aria-hidden="true" size={15} />;
  return <ShieldCheck aria-hidden="true" size={15} />;
}

function formatCreatedAt(value: string) {
  return new Intl.DateTimeFormat("en-NG", {
    timeZone: "Africa/Lagos",
    day: "2-digit",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(value));
}