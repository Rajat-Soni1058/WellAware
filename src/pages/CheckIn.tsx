import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  GraduationCap,
  HeartHandshake,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { Button, Card, SectionLabel } from "@/components/ui";
import { checkInOptionLabels, checkInRecordedHash, completedCheckInsHash, type CheckInOption } from "@/data/checkIns";
import { useDemoStudents } from "@/store/demoStudents";
import { useNotifications } from "@/context/NotificationContext";
import { cn } from "@/lib/utils";

const supportOptions = [
  {
    key: "advisor",
    icon: GraduationCap,
    description: "A one-on-one conversation with your assigned academic advisor.",
    tone: "bg-accent-soft text-accent",
  },
  {
    key: "explore",
    icon: Sparkles,
    description: "See the university services available to you — no commitment needed.",
    tone: "bg-cyan-400/10 text-cyan-300",
  },
  {
    key: "not-now",
    icon: MessageCircle,
    description: "That's completely okay. Support remains available whenever you need it.",
    tone: "bg-inset text-muted",
  },
] as const;

const services = [
  { icon: GraduationCap, name: "Academic Advisor", detail: "Course planning, workload and academic guidance", tone: "bg-accent-soft text-accent" },
  { icon: HeartHandshake, name: "Counselling Services", detail: "Confidential conversations with trained counsellors", tone: "bg-rose-400/10 text-rose-300" },
  { icon: Users, name: "Peer Support", detail: "Connect with trained student peers who listen", tone: "bg-sky-400/10 text-sky-300" },
  { icon: BookOpen, name: "Academic Assistance", detail: "Tutoring, extensions and study-skills help", tone: "bg-amber-400/10 text-amber-300" },
];

export function CheckIn() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getById, completedCheckIns, checkInChoices, selectCheckInOption, recordCheckIn } = useDemoStudents();
  const { notifyCheckIn } = useNotifications();
  const [error, setError] = useState("");
  const student = getById(id ?? "");

  if (!student) {
    return (
      <div className="mx-auto max-w-[1320px]">
        <Card className="mx-auto max-w-lg p-8 text-center">
          <h1 className="text-[18px] font-bold text-ink">Student not found</h1>
          <Link to="/students" className="mt-3 inline-block text-[13.5px] font-medium text-accent hover:underline">
            Back to Students
          </Link>
        </Card>
      </div>
    );
  }

  if (completedCheckIns.some((action) => action.studentId === student.id)) {
    return (
      <Card className="mx-auto max-w-lg p-8 text-center">
        <h1 className="text-[18px] font-bold text-ink">Check-in already recorded</h1>
        <p className="mt-2 text-[13.5px] text-copy">{student.name} has a completed check-in.</p>
        <Link to={`/support${completedCheckInsHash}`} className="mt-3 inline-block text-[13.5px] font-medium text-accent hover:underline">
          View completed check-ins
        </Link>
      </Card>
    );
  }

  const selected = checkInChoices[student.id];

  const handleSelect = (key: CheckInOption | null) => {
    selectCheckInOption(student.id, key);
    setError("");
  };

  const handleRecord = () => {
    if (!recordCheckIn(student.id)) {
      setError("The check-in could not be recorded. Select a support option and try again.");
      return;
    }
    if (selected !== "not-now") notifyCheckIn(student.name);
    navigate(`/support${checkInRecordedHash}`, { replace: true });
  };

  return (
    <div className="mx-auto max-w-[860px]">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted">Student Support</div>
        <Link
          to={`/students/${student.id}`}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-copy transition-colors hover:text-accent"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to {student.name.split(" ")[0]}'s profile
        </Link>
        <h1 className="mt-3 text-[26px] font-bold tracking-[-0.015em] text-ink">{student.name}</h1>
        <p className="mt-1 text-[14px] text-muted">
          {student.studentId} · {student.program}
        </p>
      </div>

      {/* Main card */}
      <Card className="overflow-hidden">
        <div className="px-4 py-6 sm:px-9 sm:py-8">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-accent/25 bg-accent-soft text-accent shadow-glow">
              <HeartHandshake className="h-6 w-6" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-[20px] font-bold tracking-[-0.01em] text-ink">Start a human check-in</h2>
              <p className="text-[13px] text-muted">A private, no-pressure conversation</p>
            </div>
          </div>

          <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-copy">
            "We've noticed a few changes in your recent academic activity. We wanted to check in and make sure you know
            support is available."
          </p>

          <SectionLabel className="mt-8">How would you like to proceed?</SectionLabel>
          <div className="mt-3.5 space-y-3">
            {supportOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                onClick={() => handleSelect(option.key)}
                aria-pressed={selected === option.key}
                className={cn(
                  "group flex w-full items-start gap-4 rounded-2xl border p-4 text-left transition-all duration-150",
                  "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                  selected === option.key
                    ? "border-accent/50 bg-accent-soft/75 ring-1 ring-accent/25"
                    : "border-line bg-surface hover:border-accent/45 hover:bg-inset"
                )}
              >
                <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-xl", option.tone)}>
                  <option.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[14px] font-semibold text-ink">{checkInOptionLabels[option.key]}</span>
                  <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">{option.description}</span>
                </span>
                <span
                  className={cn(
                    "mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors",
                    selected === option.key ? "border-accent/50 bg-accent-strong" : "border-line-strong bg-surface group-hover:border-accent/50"
                  )}
                  aria-hidden="true"
                >
                  {selected === option.key && <CheckCircle2 className="h-3.5 w-3.5 text-canvas" />}
                </span>
              </button>
            ))}
          </div>

          {/* Support services */}
          {(selected === "explore" || selected === "advisor") && (
            <div className="animate-fade-up mt-7">
              <SectionLabel>Support options at Central University</SectionLabel>
              <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {services.map((s) => (
                  <div key={s.name} className="rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-card-hover">
                    <div className={cn("flex h-9 w-9 items-center justify-center rounded-xl", s.tone)}>
                      <s.icon className="h-[18px] w-[18px]" aria-hidden="true" />
                    </div>
                    <div className="mt-3 text-[13.5px] font-semibold text-ink">{s.name}</div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{s.detail}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {error && (
            <p className="mt-5 text-[13px] font-medium text-rose-300" role="alert">{error}</p>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line/70 bg-inset px-4 py-4 sm:px-7">
          <div className="flex items-center gap-2 text-[12.5px] text-muted">
            <ShieldCheck className="h-4 w-4 text-accent" aria-hidden="true" />
            Demo check-in · Participation is voluntary
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Button variant="secondary" size="md" onClick={() => handleSelect(null)}>
              Reset demo
            </Button>
            <Button variant="primary" size="md" onClick={handleRecord} disabled={!selected}>
              Record Check-in
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
}
