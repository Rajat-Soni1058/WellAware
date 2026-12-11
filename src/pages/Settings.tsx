import { useState } from "react";
import {
  Bell,
  CheckCircle2,
  Info,
  ShieldCheck,
  Sliders,
  User,
} from "lucide-react";
import { Button, Card, PageHeader, SectionLabel } from "@/components/ui";
import { cn } from "@/lib/utils";
import { useBackendStatus } from "@/components/BackendStatus";
import { explanationLabel } from "@/services/mlApi";

const toggleRow =
  "flex items-center justify-between gap-4 rounded-xl border border-line/75 bg-surface px-4 py-3.5 transition-colors hover:border-line-strong";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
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
  const { health, label: backendStatus } = useBackendStatus();
  const [savedFlash, setSavedFlash] = useState(false);
  const [notif, setNotif] = useState({
    dailyDigest: true,
    highPriority: true,
    mediumPriority: false,
    weeklyReport: true,
  });

  const handleSave = () => {
    setSavedFlash(true);
    window.setTimeout(() => setSavedFlash(false), 2200);
  };

  return (
    <div className="mx-auto max-w-[980px]">
      <PageHeader title="Settings" subtitle="Configure your account, notifications and governance preferences." />

      <div className="space-y-5">
        {/* Account */}
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-inset">
              <User className="h-[18px] w-[18px] text-copy" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">Account</h2>
              <p className="text-[12.5px] text-muted">Your support-team profile</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="mb-1.5 block text-[12.5px] font-semibold text-copy">Full name</label>
              <input
                id="name"
                defaultValue="Support Team"
                className="h-10 w-full rounded-xl border border-line-strong bg-inset px-3.5 text-[13.5px] text-ink shadow-sm"
              />
            </div>
            <div>
              <label htmlFor="role" className="mb-1.5 block text-[12.5px] font-semibold text-copy">Role</label>
              <select
                id="role"
                defaultValue="support"
                className="h-10 w-full rounded-xl border border-line-strong bg-inset px-3 text-[13.5px] text-ink shadow-sm"
              >
                <option value="support">Support Team — Central University</option>
                <option value="advisor">Academic Advisor</option>
                <option value="admin">Administrator</option>
              </select>
            </div>
          </div>
        </Card>

        {/* Notifications */}
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-inset">
              <Bell className="h-[18px] w-[18px] text-copy" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">Notifications</h2>
              <p className="text-[12.5px] text-muted">Choose what lands in your inbox</p>
            </div>
          </div>
          <div className="mt-5 space-y-2.5">
            {[
              { key: "dailyDigest" as const, label: "Daily attention digest", desc: "A morning summary of students needing attention" },
              { key: "highPriority" as const, label: "High priority alerts", desc: "Immediate note when a student is classified HIGH" },
              { key: "mediumPriority" as const, label: "Medium priority review queue", desc: "Weekly nudge for medium priority reviews" },
              { key: "weeklyReport" as const, label: "Weekly wellbeing report", desc: "Aggregated trends for the support leadership" },
            ].map((row) => (
              <div key={row.key} className={toggleRow}>
                <div>
                  <div className="text-[13.5px] font-medium text-ink">{row.label}</div>
                  <div className="text-[12.5px] text-muted">{row.desc}</div>
                </div>
                <Toggle checked={notif[row.key]} onChange={(v) => setNotif((p) => ({ ...p, [row.key]: v }))} label={row.label} />
              </div>
            ))}
          </div>
        </Card>

        {/* Support Priority */}
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-inset">
              <Sliders className="h-[18px] w-[18px] text-copy" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">Support Priority</h2>
              <p className="text-[12.5px] text-muted">How classification thresholds are displayed</p>
            </div>
          </div>

          <div className="mt-5 rounded-2xl border border-line/75 bg-inset p-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <div className="text-[13.5px] font-semibold text-ink">HIGH threshold</div>
                <p className="mt-1 max-w-md text-[12.5px] leading-relaxed text-muted">
                  Students are classified as HIGH when the model's HIGH probability reaches the configured threshold.
                </p>
              </div>
              <output className="rounded-xl border border-line-strong bg-surface px-3.5 py-2 text-[16px] font-bold tabular-nums text-ink">
                {health ? health.high_threshold.toFixed(2) : "Unavailable"}
              </output>
            </div>
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-surface p-3.5 text-[12.5px] leading-relaxed text-muted">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
              The backend reads HIGH_THRESHOLD at startup. Other preferences shown here are for the demo.
            </div>
          </div>
        </Card>

        {/* Privacy */}
        <Card className="p-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-soft">
              <ShieldCheck className="h-[18px] w-[18px] text-accent" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[15px] font-bold tracking-[-0.01em] text-ink">Privacy</h2>
              <p className="text-[12.5px] text-muted">Governance defaults for this workspace</p>
            </div>
          </div>
          <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {[
              "Local demo access",
              "Session-only student activity",
              "No automated diagnosis",
              "No automated disciplinary decisions",
            ].map((item) => (
              <div key={item} className="flex items-center gap-2.5 rounded-xl border border-line/75 bg-surface px-4 py-3 text-[13px] font-medium text-ink">
                <CheckCircle2 className="h-4 w-4 text-accent" aria-hidden="true" />
                {item}
              </div>
            ))}
          </div>
        </Card>

        {/* Model information */}
        <Card className="p-6">
          <SectionLabel>Model information</SectionLabel>
          <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
            {[
              ["Model", "Support Priority Model"],
              ["Status", backendStatus],
              ["Mode", "Assistive • Human review required"],
              ["Endpoint", "POST /predict (FastAPI)"],
              ["Outputs", "LOW / MEDIUM / HIGH probability"],
              ["Explainability", health?.explanation_method ? explanationLabel(health.explanation_method) : "Unavailable"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-line/75 bg-inset px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">{k}</div>
                <div className="mt-1 text-[13.5px] font-medium text-ink">{v}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Save */}
        <div className="flex items-center justify-end gap-3 pb-2">
          {savedFlash && (
            <span className="inline-flex items-center gap-1.5 text-[13px] font-medium text-accent" role="status">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Preferences saved (demo)
            </span>
          )}
          <Button variant="secondary" size="md">Cancel</Button>
          <Button variant="primary" size="md" onClick={handleSave}>Save changes</Button>
        </div>
      </div>
    </div>
  );
}
