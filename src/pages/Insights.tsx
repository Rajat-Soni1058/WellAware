import { useMemo } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, CalendarCheck, GraduationCap, Info, Users } from "lucide-react";
import { Card, PageHeader, SectionLabel, SemanticBadge, DisclaimerNote } from "@/components/ui";
import { chartCursorFill, chartTooltip, priorityColors, signalColors, useChartAnimation } from "@/components/chartTheme";
import { getStudentIdentity, getStudentPriority, students as seededStudents } from "@/data/students";
import { hasMultipleEarlySignals } from "@/data/earlySignals";
import { useDemoStudents, type SessionSupportAction } from "@/store/demoStudents";

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;
const dayMilliseconds = 24 * 60 * 60 * 1000;

function averageCheckInDays(checkIns: SessionSupportAction[]): string {
  const durations = checkIns.flatMap((action) => {
    const startedAt = action.createdAt ? Date.parse(action.createdAt) : Number.NaN;
    const completedAt = action.completion?.timestamp ? Date.parse(action.completion.timestamp) : Number.NaN;
    if (!Number.isFinite(startedAt) || !Number.isFinite(completedAt) || completedAt < startedAt) return [];
    return [(completedAt - startedAt) / dayMilliseconds];
  });

  if (!durations.length) return "—";
  return (durations.reduce((total, duration) => total + duration, 0) / durations.length).toFixed(1);
}

function buildWorkloadData(
  completedCheckIns: SessionSupportAction[],
  followUps: SessionSupportAction[]
) {
  const activities = new Map<string, { type: "checkIns" | "reviews"; timestamp: string }>();

  for (const action of completedCheckIns) {
    if (action.type === "check-in" && action.completion?.timestamp) {
      activities.set(`check-in:${action.id}`, { type: "checkIns", timestamp: action.completion.timestamp });
    }
  }
  for (const action of followUps) {
    if (action.status === "completed" && action.completedAt) {
      activities.set(`review:${action.id}`, { type: "reviews", timestamp: action.completedAt });
    }
  }

  const counts = new Map<number, { checkIns: number; reviews: number }>();
  for (const activity of activities.values()) {
    const timestamp = Date.parse(activity.timestamp);
    if (!Number.isFinite(timestamp)) continue;
    const weekday = new Date(timestamp).getDay();
    const count = counts.get(weekday) ?? { checkIns: 0, reviews: 0 };
    count[activity.type] += 1;
    counts.set(weekday, count);
  }

  if (counts.size === 0) return [];
  return weekDays.map((day, weekday) => ({
    day,
    checkIns: counts.get(weekday)?.checkIns ?? 0,
    reviews: counts.get(weekday)?.reviews ?? 0,
  }));
}

export function Insights() {
  const { allStudents, completedCheckIns, followUps } = useDemoStudents();
  const animateCharts = useChartAnimation();

  const students = useMemo(() => {
    const unique = new Map<string, (typeof allStudents)[number]>();
    for (const student of allStudents) {
      unique.set(getStudentIdentity(student), student);
    }
    return Array.from(unique.values());
  }, [allStudents]);

  const kpis = useMemo(() => {
    const priorityCounts = students.reduce(
      (counts, student) => {
        const priority = getStudentPriority(student);
        if (priority === "LOW" || priority === "MEDIUM" || priority === "HIGH") {
          counts[priority] += 1;
        } else {
          counts.unclassified += 1;
        }
        return counts;
      },
      { LOW: 0, MEDIUM: 0, HIGH: 0, unclassified: 0 }
    );
    const classifiedStudentCount = priorityCounts.LOW + priorityCounts.MEDIUM + priorityCounts.HIGH;
    return {
      priorityCounts,
      classifiedStudentCount,
      needingAttention: priorityCounts.HIGH + priorityCounts.MEDIUM,
      completedCheckIns: completedCheckIns.length,
      averageDays: averageCheckInDays(completedCheckIns),
    };
  }, [students, completedCheckIns]);

  const priorityDistribution = useMemo(() => [
    { name: "Low", value: kpis.priorityCounts.LOW, color: priorityColors.Low },
    { name: "Medium", value: kpis.priorityCounts.MEDIUM, color: priorityColors.Medium },
    { name: "High", value: kpis.priorityCounts.HIGH, color: priorityColors.High },
  ], [kpis.priorityCounts]);

  const attentionData = useMemo(() => {
    const seededHistory = ["W1", "W2", "W3"].map((week, index) => ({
      week,
      students: seededStudents.filter((student) => student.timeline[index]?.status === "active").length,
    }));
    return [
      ...seededHistory,
      { week: "W4", students: students.filter(hasMultipleEarlySignals).length },
    ];
  }, [students]);

  const workloadData = useMemo(
    () => buildWorkloadData(completedCheckIns, followUps),
    [completedCheckIns, followUps]
  );
  const hasWorkloadActivity = workloadData.length > 0;
  const hasPriorityData = kpis.classifiedStudentCount > 0;

  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        title="Wellbeing Intelligence"
        subtitle="Aggregated, anonymized patterns to help support teams plan earlier outreach."
        right={
          <SemanticBadge tone="warning" className="rounded-xl px-3.5 py-2 text-[12.5px] font-semibold">
            <Info className="h-4 w-4" aria-hidden="true" />
            Synthetic demonstration data
          </SemanticBadge>
        }
      />

      <div className="grid grid-cols-1 gap-4 min-[460px]:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Students monitored", value: students.length, icon: Users, tone: "bg-signal-neutral-bg text-signal-neutral" },
          { label: "Needing attention", value: kpis.needingAttention, icon: Activity, tone: "bg-signal-danger-bg text-signal-danger" },
          { label: "Check-ins completed", value: kpis.completedCheckIns, icon: CalendarCheck, tone: "bg-signal-success-bg text-signal-success" },
          { label: "Avg. days to check-in", value: kpis.averageDays, icon: GraduationCap, tone: "bg-signal-warning-bg text-signal-warning" },
        ].map((kpi, i) => (
          <Card key={kpi.label} className="animate-fade-up p-5" style={{ animationDelay: `${i * 50}ms` }}>
            <div className="flex items-center gap-3.5">
              <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${kpi.tone}`}>
                <kpi.icon className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <div className="text-[12.5px] font-medium text-copy">{kpi.label}</div>
                <div className="text-[22px] font-bold leading-tight tracking-[-0.01em] text-ink transition-colors duration-300">
                  {kpi.value}
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="mt-5 grid grid-cols-1 items-start gap-5 xl:grid-cols-2">
        <Card className="animate-fade-up min-w-0 p-4 sm:p-6" style={{ animationDelay: "100ms" }}>
          <SectionLabel>Students Needing Attention</SectionLabel>
          <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.01em] text-ink">
            Weekly trend of students with multiple changing signals.
          </h2>
          <div className="mt-2 h-[220px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={attentionData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="week" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
                <Tooltip {...chartTooltip} cursor={{ fill: chartCursorFill }} />
                <Bar dataKey="students" name="Students" fill={signalColors.grades} radius={[6, 6, 0, 0]} maxBarSize={42} isAnimationActive={animateCharts} animationDuration={600} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="animate-fade-up min-w-0 p-4 sm:p-6" style={{ animationDelay: "160ms" }}>
          <SectionLabel>Support Workload</SectionLabel>
          <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.01em] text-ink">
            Check-ins and reviews by weekday.
          </h2>
          {hasWorkloadActivity ? (
            <div className="mt-2 h-[220px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={workloadData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" tickLine={false} axisLine={false} />
                  <YAxis allowDecimals={false} width={32} tickLine={false} axisLine={false} />
                  <Tooltip {...chartTooltip} cursor={{ fill: chartCursorFill }} />
                  <Legend iconType="circle" iconSize={8} formatter={(value) => <span className="text-[12.5px] text-copy">{value}</span>} />
                  <Bar dataKey="checkIns" name="Check-ins" fill={signalColors.grades} radius={[5, 5, 0, 0]} maxBarSize={22} isAnimationActive={animateCharts} animationDuration={600} />
                  <Bar dataKey="reviews" name="Reviews" fill={signalColors.engagement} radius={[5, 5, 0, 0]} maxBarSize={22} isAnimationActive={animateCharts} animationDuration={600} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="mt-2 flex h-[220px] items-center justify-center rounded-xl border border-dashed border-line-strong bg-raised px-4 text-center text-[13px] text-muted">
              No timestamped check-in or review activity available yet.
            </div>
          )}
        </Card>
      </div>

      <Card className="animate-fade-up mt-5 min-w-0 p-4 sm:p-6" style={{ animationDelay: "220ms" }}>
        <SectionLabel>Support Priority Distribution</SectionLabel>
        <h2 className="mt-1 text-[16.5px] font-bold tracking-[-0.01em] text-ink">
          Current cohort snapshot
        </h2>
        {kpis.priorityCounts.unclassified > 0 && (
          <p className="mt-1 text-[12px] leading-relaxed text-signal-warning">
            {kpis.priorityCounts.unclassified} of {students.length} unique students have no valid support priority and are not included in this distribution.
          </p>
        )}
        {hasPriorityData ? (
          <div className="mt-2 h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityDistribution}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={3}
                  strokeWidth={0}
                  isAnimationActive={animateCharts}
                  animationDuration={600}
                >
                  {priorityDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip {...chartTooltip} formatter={(value: number | string, name) => [`${value} students`, String(name)]} />
                <Legend
                  verticalAlign="bottom"
                  iconType="circle"
                  iconSize={8}
                  formatter={(value) => <span className="text-[12.5px] text-copy">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="mt-2 flex h-[240px] items-center justify-center rounded-xl border border-dashed border-line-strong bg-raised px-4 text-center text-[13px] text-muted">
            {students.length > 0 ? "No valid support priority values available." : "No student records available."}
          </div>
        )}
      </Card>

      <DisclaimerNote className="mt-5 px-1">
        Synthetic demonstration data — these charts do not represent real university statistics. Support Priority is an
        assistive signal, not a diagnosis.
      </DisclaimerNote>
    </div>
  );
}
