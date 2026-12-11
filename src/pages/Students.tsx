import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Plus, Search, SlidersHorizontal } from "lucide-react";
import {
  Card,
  DisclaimerNote,
  LinkButton,
  PageHeader,
  PriorityBadge,
  SignalChip,
  SignalWarningChip,
  Table,
  Td,
  Th,
  THead,
  Tr,
} from "@/components/ui";
import { getStudentPriority } from "@/data/students";
import { useDemoStudents } from "@/store/demoStudents";
import type { PriorityLevel, Student } from "@/data/students";
import { cn } from "@/lib/utils";

const trendFromPriority: Record<PriorityLevel, { label: string; direction: "down" | "flat" }> = {
  HIGH: { label: "Declining", direction: "down" },
  MEDIUM: { label: "Watch", direction: "down" },
  LOW: { label: "Stable", direction: "flat" },
};

function programName(student: Student) {
  return student.program.split("•")[1]?.trim() ?? student.program;
}

export function Students() {
  const { pendingStudents } = useDemoStudents();
  const [query, setQuery] = useState("");
  const [priority, setPriority] = useState<"ALL" | PriorityLevel>("ALL");
  const [program, setProgram] = useState("ALL");

  const programs = useMemo(() => {
    const set = new Set(pendingStudents.map(programName));
    return ["ALL", ...Array.from(set)];
  }, [pendingStudents]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pendingStudents.filter((s) => {
      if (priority !== "ALL" && getStudentPriority(s) !== priority) return false;
      if (program !== "ALL" && programName(s) !== program) return false;
      if (q && !(s.name.toLowerCase().includes(q) || s.studentId.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [pendingStudents, query, priority, program]);

  const selectClass =
    "h-10 w-full appearance-none rounded-xl border border-line-strong bg-inset px-3 pr-8 text-[13.5px] font-medium text-copy shadow-sm transition-colors hover:border-accent/45";

  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        title="Students"
        subtitle="Demo directory · Example priority labels. Open a profile for a live estimate."
        right={
          <LinkButton to="/analyze" variant="primary" size="md">
            <Plus className="h-4 w-4" aria-hidden="true" />
            Analyze Student
          </LinkButton>
        }
      />

      {/* Controls */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative w-full sm:max-w-[340px] sm:flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search students"
            aria-label="Search students by name or ID"
            className="h-10 w-full rounded-xl border border-line-strong bg-inset pl-10 pr-4 text-[13.5px] text-ink shadow-sm placeholder:text-muted transition-colors hover:border-accent/45"
          />
        </div>

        <div className="relative min-w-0 max-w-full">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value as "ALL" | PriorityLevel)}
            aria-label="Filter by support priority"
            className={selectClass}
          >
            <option value="ALL">All priorities</option>
            <option value="HIGH">High priority</option>
            <option value="MEDIUM">Medium priority</option>
            <option value="LOW">Low priority</option>
          </select>
          <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 rotate-90 -translate-y-1/2 text-muted" aria-hidden="true" />
        </div>

        <div className="relative min-w-0 max-w-full">
          <select
            value={program}
            onChange={(e) => setProgram(e.target.value)}
            aria-label="Filter by program"
            className={selectClass}
          >
            {programs.map((p) => (
              <option key={p} value={p}>{p === "ALL" ? "All programs" : p}</option>
            ))}
          </select>
          <ChevronRight className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 rotate-90 -translate-y-1/2 text-muted" aria-hidden="true" />
        </div>

        <div className="ml-auto flex items-center gap-2 text-[12.5px] text-muted">
          <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
          {filtered.length} of {pendingStudents.length} students
        </div>
      </div>

      {/* Table */}
      <Card className="overflow-hidden">
        <Table className="student-directory">
          <THead>
            <Th>Student</Th>
            <Th>Student ID</Th>
            <Th>Program</Th>
            <Th>Year</Th>
            <Th>Support Priority</Th>
            <Th>Key Signals</Th>
            <Th>Trend</Th>
            <Th>Last Updated</Th>
          </THead>
          <tbody role="rowgroup">
            {filtered.map((student) => {
              const level = getStudentPriority(student);
              const isNew = !level;
              const trend = level ? trendFromPriority[level] : { label: "New entry", direction: "flat" as const };
              return (
                <Tr key={student.id}>
                  <Td>
                    <Link
                      to={`/students/${student.id}`}
                      className="group flex items-center gap-3 outline-offset-4"
                      aria-label={`Open profile for ${student.name}`}
                    >
                      <span
                        className={cn(
                          "flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-[12px] font-bold",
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
                      <span className="text-[13.5px] font-semibold text-ink group-hover:text-accent transition-colors">
                        {student.name}
                      </span>
                      <ChevronRight className="h-3.5 w-3.5 text-muted opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" />
                    </Link>
                  </Td>
                  <Td data-label="Student ID" className="font-medium text-copy">{student.studentId}</Td>
                  <Td data-label="Program">{student.program}</Td>
                  <Td data-label="Year">{student.year}</Td>
                  <Td data-label="Support priority">
                    {isNew ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-inset px-2.5 py-0.5 text-[11px] font-semibold tracking-wide text-muted">
                        <span className="h-1.5 w-1.5 rounded-full bg-muted" aria-hidden="true" />
                        Not rated
                      </span>
                    ) : (
                      <PriorityBadge level={level} />
                    )}
                  </Td>
                  <Td data-label="Key signals">
                    <div className="flex max-w-[250px] flex-wrap gap-1.5">
                      {student.keySignals.map((s) =>
                        s.includes("↓") ? <SignalWarningChip key={s}>{s}</SignalWarningChip> : <SignalChip key={s}>{s}</SignalChip>
                      )}
                    </div>
                  </Td>
                  <Td data-label="Trend">
                    <span className={cn("inline-flex items-center gap-1.5 text-[13px] font-medium", trend.direction === "down" ? "text-signal-danger" : "text-signal-neutral")}>
                      {isNew ? null : trend.direction === "down" ? (
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                          <path d="M2 5l4.5 4.5L9 7l5 5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                          <path d="M14 8.5V12h-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 16 16" className="h-3.5 w-3.5" fill="none" aria-hidden="true">
                          <path d="M2 8h12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
                        </svg>
                      )}
                      {trend.label}
                    </span>
                  </Td>
                  <Td data-label="Last updated" className="text-[13px] text-muted">{student.lastUpdated}</Td>
                </Tr>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-sm text-muted">
                  {pendingStudents.length ? "No students match your filters." : "No students have a pending check-in."}
                </td>
              </tr>
            )}
          </tbody>
        </Table>
        <DisclaimerNote>Support Priority is an assistive signal, not a diagnosis. Predictions are generated live on each student profile.</DisclaimerNote>
      </Card>
    </div>
  );
}
