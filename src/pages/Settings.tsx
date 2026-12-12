import { useState } from "react";
import {
  Activity,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  Database,
  GraduationCap,
  Info,
  KeyRound,
  LogOut,
  RotateCcw,
  Sliders,
  Users,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useBackendStatus } from "@/components/BackendStatus";
import { Button, Card, PageHeader } from "@/components/ui";
import { useDemoStudents } from "@/store/demoStudents";
import { explanationLabel } from "@/services/mlApi";
import { cn } from "@/lib/utils";

type NotificationKey = "highPriority" | "mediumPriority" | "dailyDigest" | "weeklyReport";

const notificationOptions: { key: NotificationKey; label: string; description: string }[] = [
  { key: "highPriority", label: "High Priority Alerts", description: "Alerts when a student receives HIGH support priority." },
  { key: "mediumPriority", label: "Medium Priority Review", description: "Notifications for students requiring additional review." },
  { key: "dailyDigest", label: "Daily Attention Summary", description: "A summary of students currently needing attention." },
  { key: "weeklyReport", label: "Weekly Wellbeing Report", description: "An overview of student wellbeing trends." },
];

const integrationCapabilities = [
  { icon: GraduationCap, title: "Student Records Integration", description: "Retrieve institutional student information." },
  { icon: CalendarDays, title: "Attendance Integration", description: "Access attendance information from institutional systems." },
  { icon: BookOpen, title: "Academic Performance", description: "Retrieve grades and assignment information." },
  { icon: KeyRound, title: "Secure API Authentication", description: "Support authorized institutional API access in a future implementation." },
];

const governanceDefaults = [
  "Local demo access",
  "Session-only student activity",
  "No automated diagnosis",
  "No automated disciplinary decisions",
];

function isValidApiBaseUrl(value: string) {
  try {
    const url = new URL(value);
    return (url.protocol === "https:" || url.protocol === "http:")
      && Boolean(url.hostname)
      && !url.username
      && !url.password;
  } catch {
    return false;
  }
}

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        checked ? "bg-accent-strong" : "bg-line-strong"
      )}
    >
      <span
        className={cn(
          "inline-block h-[18px] w-[18px] transform rounded-full shadow transition-transform",
          checked ? "translate-x-[22px] bg-canvas" : "translate-x-[3px] bg-copy"
        )}
      />
    </button>
  );
}

export function Settings() {
  const navigate = useNavigate();
  const { organizationName, resetDemoData, signOut } = useDemoStudents();
  const { health, label: backendStatus } = useBackendStatus();
  const [notif, setNotif] = useState<Record<NotificationKey, boolean>>({
    dailyDigest: true,
    highPriority: true,
    mediumPriority: false,
    weeklyReport: true,
  });
  const [databaseUrl, setDatabaseUrl] = useState("");
  const [databaseUrlTouched, setDatabaseUrlTouched] = useState(false);
  const [resetNotice, setResetNotice] = useState("");
  const databaseUrlError = databaseUrlTouched && databaseUrl.length > 0 && !isValidApiBaseUrl(databaseUrl);

  const handleResetDemoData = () => {
    if (!window.confirm("Reset demo data? This removes students and check-ins added during this session and restores the built-in synthetic dataset.")) {
      return;
    }
    resetDemoData();
    setResetNotice("Demo data restored to the original synthetic student records.");
  };

  const handleLogout = () => {
    if (!window.confirm("Log out of this workspace? Session-only demo changes will be cleared.")) {
      return;
    }
    signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className="mx-auto max-w-[1080px]">
      <PageHeader
        title="Settings"
        subtitle="Manage your organization workspace, notification preferences, model information and demo session."
      />

      <div className="space-y-5">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Building2 className="h-[19px] w-[19px]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">Organization Profile</h2>
              <p className="text-[12.5px] text-muted">Workspace identity and account details</p>
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-line/75 bg-inset px-4 py-3.5 sm:col-span-2">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Organization Name</dt>
              <dd className="mt-1 break-words text-[14px] font-semibold text-ink">{organizationName ?? "Unavailable"}</dd>
            </div>
            <div className="rounded-xl border border-line/75 bg-inset px-4 py-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Account Type</dt>
              <dd className="mt-1 text-[13.5px] font-medium text-ink">Institutional Workspace</dd>
            </div>
            <div className="rounded-xl border border-line/75 bg-inset px-4 py-3.5">
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Account Role</dt>
              <dd className="mt-1 text-[13.5px] font-medium text-ink">Support Team</dd>
            </div>
          </dl>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line/75 bg-surface px-4 py-3">
            <div>
              <div className="text-[13px] font-semibold text-ink">Workspace Status</div>
              <p className="text-[12px] text-muted">This demo workspace is active for the current session.</p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-signal-success-border bg-signal-success-bg px-2.5 py-1 text-[11px] font-semibold text-signal-success">
              <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
              Active
            </span>
          </div>

          <div className="mt-4 border-t border-line/70 pt-4">
            <h3 className="text-[13px] font-semibold text-ink">Workspace safeguards</h3>
            <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {governanceDefaults.map((item) => (
                <div key={item} className="flex items-center gap-2 rounded-xl border border-line/75 bg-surface px-3.5 py-2.5 text-[12.5px] font-medium text-copy">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </div>
              ))}
            </div>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-inset text-copy">
              <Bell className="h-[19px] w-[19px]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">Notification Preferences</h2>
              <p className="text-[12.5px] text-muted">Choose the in-app attention summaries most useful to your team</p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {notificationOptions.map((option) => (
              <div key={option.key} className="flex items-center justify-between gap-4 rounded-xl border border-line/75 bg-surface px-4 py-3.5 transition-colors hover:border-line-strong">
                <div className="min-w-0">
                  <div className="text-[13.5px] font-medium text-ink">{option.label}</div>
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted">{option.description}</div>
                </div>
                <div className="flex shrink-0 items-center gap-2.5">
                  <span className={cn("text-[11px] font-semibold", notif[option.key] ? "text-accent" : "text-muted")}>
                    {notif[option.key] ? "Enabled" : "Disabled"}
                  </span>
                  <Toggle
                    checked={notif[option.key]}
                    onChange={(value) => setNotif((previous) => ({ ...previous, [option.key]: value }))}
                    label={option.label}
                  />
                </div>
              </div>
            ))}
          </div>
          <p className="mt-3 flex items-start gap-2 text-[12px] leading-relaxed text-muted">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            Preferences apply to this demo session. No real email, SMS or push notifications are sent.
          </p>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Sliders className="h-[19px] w-[19px]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">AI Model Configuration</h2>
              <p className="text-[12.5px] text-muted">Live model health and read-only prediction configuration</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { label: "Model Name", value: "Support Priority Model" },
              { label: "Model Status", value: backendStatus },
              { label: "Prediction Mode", value: "Assistive — Human Review Required" },
              { label: "Output Categories", value: "LOW / MEDIUM / HIGH" },
              { label: "Explainability", value: health?.explanation_method ? explanationLabel(health.explanation_method) : "Unavailable" },
              { label: "Prediction Endpoint", value: "POST /predict (FastAPI)" },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-line/75 bg-inset px-4 py-3.5">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{item.label}</div>
                <div className="mt-1.5 text-[13.5px] font-medium leading-relaxed text-ink">{item.value}</div>
              </div>
            ))}
            <div className="rounded-xl border border-line/75 bg-inset px-4 py-3.5 sm:col-span-2 lg:col-span-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">High Priority Threshold</div>
                  <p className="mt-1 text-[12px] text-muted">Configured by the backend at startup; displayed here as read-only.</p>
                </div>
                <output className="rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-[16px] font-bold tabular-nums text-ink">
                  {health ? health.high_threshold.toFixed(2) : "Unavailable"}
                </output>
              </div>
            </div>
          </div>
        </Card>

        <Card className="overflow-hidden p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent">
              <Database className="h-[19px] w-[19px]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">Data Source &amp; Integration</h2>
              <p className="text-[12.5px] text-muted">Demonstration data today, with a path to authorized institutional systems</p>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-line/75 bg-inset p-4 sm:p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-[13.5px] font-semibold text-ink">Current Data Source</h3>
                  <p className="mt-1 text-[12.5px] text-muted">WellAware currently uses built-in synthetic student records for demonstration.</p>
                </div>
                <span className="shrink-0 rounded-full border border-signal-success-border bg-signal-success-bg px-2.5 py-1 text-[10px] font-semibold text-signal-success">Active</span>
              </div>
              <div className="mt-4 rounded-xl border border-line/75 bg-surface px-3.5 py-3">
                <div className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted">Data Source</div>
                <div className="mt-1 text-[13.5px] font-semibold text-ink">Synthetic Dataset</div>
              </div>
            </div>

            <div className="rounded-2xl border border-accent/20 bg-accent-soft/45 p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent">
                  <Building2 className="h-[18px] w-[18px]" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="text-[13.5px] font-semibold text-ink">Organization Database Connection</h3>
                  <p className="mt-1 text-[12.5px] leading-relaxed text-muted">Configure a future integration point without connecting or sending data.</p>
                </div>
              </div>
              <label htmlFor="database-api-url" className="mt-4 block text-[12.5px] font-semibold text-copy">
                College / University Database API URL
              </label>
              <input
                id="database-api-url"
                type="url"
                inputMode="url"
                value={databaseUrl}
                onChange={(event) => setDatabaseUrl(event.currentTarget.value)}
                onBlur={() => setDatabaseUrlTouched(true)}
                placeholder="https://api.your-college.edu/v1"
                aria-invalid={databaseUrlError}
                aria-describedby="database-api-help database-api-error"
                className={cn(
                  "mt-1.5 h-10 w-full rounded-xl border bg-surface px-3.5 text-[13px] text-ink shadow-sm outline-none transition-colors focus:border-accent",
                  databaseUrlError ? "border-signal-danger-border" : "border-line-strong"
                )}
              />
              <p id="database-api-help" className="mt-2 text-[12px] leading-relaxed text-muted">
                Enter your institution&apos;s API base URL to configure a future database integration.
              </p>
              <p id="database-api-error" className="mt-1 min-h-4 text-[11.5px] text-signal-danger" aria-live="polite">
                {databaseUrlError ? "Enter a valid HTTP or HTTPS URL without embedded credentials." : ""}
              </p>
              <Button
                variant="secondary"
                size="md"
                disabled
                title="Database connections are not available in this prototype."
                className="mt-2 w-full sm:w-auto"
              >
                Connect Database — Coming Soon
              </Button>
            </div>
          </div>

          <div className="mt-6">
            <div className="mb-3">
              <h3 className="text-[13.5px] font-semibold text-ink">Future Integration Capabilities</h3>
              <p className="text-[12px] text-muted">Designed for a future, authorized institutional deployment</p>
            </div>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {integrationCapabilities.map((capability) => (
                <div key={capability.title} className="rounded-xl border border-line/75 bg-surface p-4 transition-colors hover:border-accent/35">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-inset text-accent">
                    <capability.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                  </div>
                  <h4 className="mt-3 text-[12.5px] font-semibold leading-snug text-ink">{capability.title}</h4>
                  <p className="mt-1.5 text-[11.5px] leading-relaxed text-muted">{capability.description}</p>
                </div>
              ))}
            </div>
          </div>
          <p className="mt-4 rounded-xl border border-line/75 bg-inset px-4 py-3 text-[12px] leading-relaxed text-muted">
            Future integration will allow WellAware to connect with institutional information systems and use authorized student data instead of synthetic records.
          </p>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-inset text-copy">
              <Activity className="h-[19px] w-[19px]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[16px] font-bold tracking-[-0.01em] text-ink">Session Management</h2>
              <p className="text-[12.5px] text-muted">Reset demonstration activity or end the current workspace session</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-line/75 bg-surface p-4">
              <div className="flex items-start gap-3">
                <RotateCcw className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13.5px] font-semibold text-ink">Reset Demo Data</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">Restore the built-in synthetic dataset and clear session-added students, check-ins and selections.</p>
                  <Button variant="secondary" size="md" onClick={handleResetDemoData} className="mt-4">
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Reset Demo Data
                  </Button>
                </div>
              </div>
            </div>
            <div className="rounded-xl border border-line/75 bg-surface p-4">
              <div className="flex items-start gap-3">
                <LogOut className="mt-0.5 h-5 w-5 shrink-0 text-signal-danger" aria-hidden="true" />
                <div className="min-w-0 flex-1">
                  <h3 className="text-[13.5px] font-semibold text-ink">Logout</h3>
                  <p className="mt-1 text-[12px] leading-relaxed text-muted">End this session and return to the existing sign-in page.</p>
                  <Button variant="danger" size="md" onClick={handleLogout} className="mt-4">
                    <LogOut className="h-4 w-4" aria-hidden="true" />
                    Logout
                  </Button>
                </div>
              </div>
            </div>
          </div>
          {resetNotice && (
            <p className="mt-4 inline-flex items-center gap-2 text-[12.5px] font-medium text-accent" role="status">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              {resetNotice}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
