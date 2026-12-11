import { Link } from "react-router-dom";
import {
  BarChart3,
  CalendarClock,
  CalendarX,
  ClipboardList,
  GraduationCap,
  HeartHandshake,
  Users,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, PageHeader, PriorityBadge, SectionLabel, DisclaimerNote } from "@/components/ui";
import { chartCursorFill, chartTooltip, signalColors, useChartAnimation } from "@/components/chartTheme";
import { getStudentPriority } from "@/data/students";
import { hasMultipleEarlySignals, summarizeEarlySignal } from "@/data/earlySignals";
import { useDemoStudents } from "@/store/demoStudents";
import { cn } from "@/lib/utils";

const signalTypes = [
  { key: "attendance", label: "Attendance decline", shortLabel: "Attendance", icon: CalendarX, detail: "Students with meaningful attendance drops" },
  { key: "assignments", label: "Assignment completion", shortLabel: "Assignments", icon: ClipboardList, detail: "Lower completion or missed assignments" },
  { key: "grades", label: "Grade decline", shortLabel: "Grades", icon: GraduationCap, detail: "Falling average grades across assessments" },
  { key: "engagement", label: "Engagement decline", shortLabel: "Engagement", icon: HeartHandshake, detail: "Reduced LMS and campus engagement" },
  { key: "missed", label: "Missed classes", shortLabel: "Absences", icon: CalendarX, detail: "Repeated absences across timetabled classes" },
  { key: "late", label: "Late submissions", shortLabel: "Late work", icon: CalendarClock, detail: "Deadlines missed across active courses" },
] as const;

export function EarlySignals() {
  const { allStudents } = useDemoStudents();
  const animateCharts = useChartAnimation();
  const multiSignal = allStudents.filter(hasMultipleEarlySignals);
  const signals = signalTypes.map((signal) => ({
    ...signal,
    color: signalColors[signal.key],
    ...summarizeEarlySignal(allStudents, signal.key),
  }));

  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        title="Early Signals"
        subtitle="Surface meaningful changes across observable student signals."
        right={
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 shadow-card">
            <Users className="h-4 w-4 text-muted" aria-hidden="true" />
            <span className="text-[12.5px] font-medium text-copy">
              {multiSignal.length} students with multiple changing signals
            </span>
          </div>
        }
      />

      {/* Signal type cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {signals.map((sig, i) => (
          <Card key={sig.key} className="min-w-0 p-5 transition-[border-color,box-shadow] hover:border-accent/30 hover:shadow-card-hover motion-safe:animate-fade-up" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-start justify-between">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl" style={{ backgroundColor: `${sig.color}18` }}>
                <sig.icon className="h-5 w-5" style={{ color: sig.color }} aria-hidden="true" />
              </div>
              <span className="rounded-full border border-line bg-inset px-2.5 py-1 text-xs font-semibold text-copy">{sig.count} students</span>
            </div>
            <h3 className="mt-3.5 text-[14.5px] font-bold tracking-[-0.01em] text-ink">{sig.label}</h3>
            <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{sig.detail}</p>
            <div className="mt-4 h-[72px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sig.distribution} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
                  <defs>
                    <linearGradient id={`grad-${sig.key}`} x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor={sig.color} stopOpacity={0.25} />
                      <stop offset="100%" stopColor={sig.color} stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="student" hide />
                  <YAxis yAxisId="value" domain={["dataMin", "dataMax"]} hide />
                  {sig.key === "assignments" && <YAxis yAxisId="missed" domain={[0, "dataMax"]} hide />}
                  <Tooltip
                    {...chartTooltip}
                    cursor={{ stroke: "rgb(var(--line-strong))" }}
                  />
                  <Area
                    type="linear"
                    dataKey="value"
                    yAxisId="value"
                    name={sig.label}
                    unit={sig.unit}
                    stroke={sig.color}
                    strokeWidth={2}
                    fill={`url(#grad-${sig.key})`}
                    dot={false}
                    activeDot={{ r: 3 }}
                    isAnimationActive={animateCharts}
                    animationDuration={600}
                  />
                  {sig.key === "assignments" && (
                    <Area
                      type="linear"
                      dataKey="missedAssignments"
                      yAxisId="missed"
                      name="Missed assignments"
                      stroke={sig.color}
                      strokeDasharray="4 3"
                      fill="none"
                      dot={false}
                      isAnimationActive={animateCharts}
                      animationDuration={600}
                    />
                  )}
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-1 text-[11.5px] text-muted">
              {sig.key === "assignments" ? "Sorted by completion · dashed line shows missed work" : "Current student values, lowest to highest"}
            </p>
          </Card>
        ))}
      </div>

      {/* Multi-signal students */}
      <Card className="animate-fade-up mt-5 overflow-hidden" style={{ animationDelay: "200ms" }}>
        <div className="px-6 pb-4 pt-5">
          <SectionLabel>Students with multiple changing signals</SectionLabel>
          <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.01em] text-ink">
            Cross-signal changes worth a human check-in
          </h2>
          <p className="mt-1 text-[13px] text-muted">
            These students show more than one meaningful change across observable academic and engagement signals.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 px-6 pb-6 md:grid-cols-2 xl:grid-cols-3">
          {multiSignal.map((student) => {
            const priority = getStudentPriority(student);
            return (
              <Link
              key={student.id}
              to={`/students/${student.id}`}
              className="group rounded-2xl border border-line bg-surface p-4 shadow-card transition-all hover:-translate-y-0.5 hover:border-accent/25 hover:shadow-card-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-9 w-9 items-center justify-center rounded-full text-[12px] font-bold",
                      student.avatarTone === "rose" && "bg-rose-400/10 text-rose-300",
                      student.avatarTone === "amber" && "bg-amber-400/10 text-amber-300",
                      student.avatarTone === "teal" && "bg-accent-soft text-accent",
                      student.avatarTone === "sky" && "bg-sky-400/10 text-sky-300",
                      student.avatarTone === "violet" && "bg-cyan-400/10 text-cyan-300",
                      student.avatarTone === "slate" && "bg-inset text-muted"
                    )}
                    aria-hidden="true"
                  >
                    {student.initials}
                  </span>
                  <div>
                    <div className="text-[13.5px] font-semibold text-ink group-hover:text-accent transition-colors">
                      {student.name}
                    </div>
                    <div className="text-[12px] text-muted">{student.studentId}</div>
                  </div>
                </div>
                {priority && <PriorityBadge level={priority} />}
              </div>
              <div className="mt-3.5 grid grid-cols-2 gap-2 text-[12px]">
                <div className="rounded-lg bg-raised/60 px-2.5 py-1.5">
                  <div className="text-muted">Attendance</div>
                  <div className="font-semibold text-ink">{student.attendance_rate}%</div>
                </div>
                <div className="rounded-lg bg-raised/60 px-2.5 py-1.5">
                  <div className="text-muted">Completion</div>
                  <div className="font-semibold text-ink">{student.assignment_completion}%</div>
                </div>
              </div>
              </Link>
            );
          })}
        </div>

        <div className="border-t border-line/70 px-6 py-4">
          <div className="flex items-center gap-2 text-[12.5px] text-muted">
            <BarChart3 className="h-4 w-4 text-muted" aria-hidden="true" />
            Counts reflect observable signal changes, not clinical indicators.
          </div>
        </div>
      </Card>

      {/* Cohort signal counts */}
      <Card className="animate-fade-up mt-5 p-6" style={{ animationDelay: "260ms" }}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <SectionLabel>Signal counts</SectionLabel>
            <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.01em] text-ink">
              Students meeting each signal criterion
            </h2>
          </div>
        </div>
        <div className="mt-5 h-[220px]">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={signals} margin={{ top: 4, right: 8, bottom: 0, left: 8 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="shortLabel" tickLine={false} axisLine={false} />
              <YAxis allowDecimals={false} domain={[0, allStudents.length]} hide />
              <Tooltip
                {...chartTooltip}
                cursor={{ fill: chartCursorFill }}
                labelFormatter={(_, items) => items[0]?.payload.label ?? ""}
                formatter={(value: number | string) => [`${value} students`, ""]}
              />
              <Bar dataKey="count" radius={[5, 5, 0, 0]} maxBarSize={26} isAnimationActive={animateCharts} animationDuration={600}>
                {signals.map((signal) => <Cell key={signal.key} fill={signal.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <DisclaimerNote className="px-0 pt-4">
          Synthetic demonstration data. Observable signals only — not clinical or mental-health indicators.
        </DisclaimerNote>
      </Card>
    </div>
  );
}
