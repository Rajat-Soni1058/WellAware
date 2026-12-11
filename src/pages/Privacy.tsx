import {
  BadgeCheck,
  Eye,
  FileLock2,
  ScrollText,
  ShieldCheck,
  UserCheck,
  Ban,
} from "lucide-react";
import { Card, PageHeader, SectionLabel } from "@/components/ui";

const principles = [
  {
    icon: UserCheck,
    title: "Human-in-the-loop",
    desc: "Every support priority is reviewed by authorized staff before any action. The model informs — people decide.",
    tone: "bg-accent-soft text-accent",
  },
  {
    icon: Eye,
    title: "Local access",
    desc: "This demo runs on your device. Institutional use requires staff authentication and role-based access.",
    tone: "bg-sky-400/10 text-sky-300",
  },
  {
    icon: ScrollText,
    title: "Session-only activity",
    desc: "New demo profiles and check-ins stay in the current browser session. The API does not store submitted signals.",
    tone: "bg-cyan-400/10 text-cyan-300",
  },
  {
    icon: FileLock2,
    title: "Fictional student records",
    desc: "The built-in directory uses fictional profiles. Use fictional values and pseudonyms in the Analyze Student form.",
    tone: "bg-amber-400/10 text-amber-300",
  },
];

const exclusions = [
  "No automated diagnosis",
  "No automated disciplinary decisions",
  "No mental-health predictions",
  "No automated messages to students",
];

export function Privacy() {
  return (
    <div className="mx-auto max-w-[980px]">
      <PageHeader
        title="Privacy & Governance"
        subtitle="How WellAware protects students and keeps humans in charge of support."
      />

      {/* Prominent statement */}
      <Card className="animate-fade-up overflow-hidden border-accent/25 bg-gradient-to-br from-accent-soft to-surface">
        <div className="flex items-start gap-4 p-7">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-accent-soft">
            <ShieldCheck className="h-6 w-6 text-ink" aria-hidden="true" />
          </div>
          <div>
            <SectionLabel className="text-accent">Our commitment</SectionLabel>
            <p className="mt-2 text-[19px] font-bold leading-snug tracking-[-0.01em] text-ink">
              AI-generated support priority is an assistive signal, not a diagnosis.
            </p>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-relaxed text-copy">
              WellAware surfaces meaningful changes in observable academic and engagement signals so that trained staff
              can start supportive human conversations earlier. It never labels, diagnoses or penalizes students.
            </p>
          </div>
        </div>
      </Card>

      {/* Principles */}
      <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
        {principles.map((p, i) => (
          <Card key={p.title} className="animate-fade-up p-6" style={{ animationDelay: `${i * 60}ms` }}>
            <div className={`flex h-10 w-10 items-center justify-center rounded-xl ${p.tone}`}>
              <p.icon className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-3.5 text-[15.5px] font-bold tracking-[-0.01em] text-ink">{p.title}</h2>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">{p.desc}</p>
          </Card>
        ))}
      </div>

      {/* What WellAware never does */}
      <Card className="animate-fade-up mt-5 p-6" style={{ animationDelay: "240ms" }}>
        <SectionLabel>What WellAware never does</SectionLabel>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {exclusions.map((item) => (
            <div key={item} className="flex items-center gap-3 rounded-xl border border-line/75 bg-inset px-4 py-3">
              <Ban className="h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span className="text-[13px] font-medium text-ink">{item}</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Governance detail */}
      <Card className="animate-fade-up mt-5 p-6" style={{ animationDelay: "300ms" }}>
        <SectionLabel>Governance detail</SectionLabel>
        <div className="mt-4 space-y-4 text-[13.5px] leading-relaxed text-copy">
          <div className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-ink">Purpose limitation.</strong> Signals are used solely to
              enable earlier, supportive human contact. They are never used for admissions, grading, placements or
              discipline.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-ink">Transparency.</strong> Every prediction is accompanied by
              per-signal explanations and a visible disclaimer, so staff always understand what the model observed.
            </p>
          </div>
          <div className="flex items-start gap-3">
            <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
            <p>
              <strong className="font-semibold text-ink">Oversight.</strong> The Support Priority Model is
              a local prototype. Any institutional rollout requires independent evaluation and a process for staff
              and students to question estimates.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}
