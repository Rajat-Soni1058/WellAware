import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, CheckCircle2, ClipboardList, Eye, Inbox, RotateCcw } from "lucide-react";
import { Button, Card, PageHeader, PriorityBadge, DisclaimerNote } from "@/components/ui";
import { checkInOptionLabels, checkInRecordedHash, completedCheckInsHash } from "@/data/checkIns";
import type { Student } from "@/data/students";
import { useDemoStudents, type SessionSupportAction } from "@/store/demoStudents";
import { cn } from "@/lib/utils";

const completedSectionId = completedCheckInsHash.slice(1);
const completionDate = new Intl.DateTimeFormat(undefined, { dateStyle: "medium", timeStyle: "short" });

function Avatar({ student }: { student: Student }) {
  return (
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
  );
}

function ActionRow({
  action,
  student,
  highlighted,
  onStatusChange,
}: {
  action: SessionSupportAction;
  student: Student;
  highlighted: boolean;
  onStatusChange: (id: string, status: SessionSupportAction["status"]) => void;
}) {
  const { completion } = action;

  return (
    <div className={cn(
      "flex flex-wrap items-center gap-4 px-5 py-4 transition-colors hover:bg-raised/60",
      highlighted && "bg-accent-soft/75"
    )}>
      <div className="flex min-w-[220px] flex-1 items-center gap-3">
        <Avatar student={student} />
        <div>
          <Link
            to={`/students/${student.id}`}
            className="text-[13.5px] font-semibold text-ink transition-colors hover:text-accent"
          >
            {completion?.studentName ?? student.name}
          </Link>
          <div className="text-[12px] text-muted">
            {completion?.studentNumber ?? student.studentId} · {student.program.split("•")[1]?.trim() ?? student.program}
          </div>
        </div>
      </div>
      {action.priority ? <PriorityBadge level={action.priority} /> : <span className="text-[12px] text-muted">Not rated</span>}
      <div className="min-w-[170px] flex-1">
        <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">Recommended</div>
        <div className="mt-0.5 text-[13px] font-medium text-ink">{action.recommended}</div>
        {completion && (
          <div className="mt-1 text-[12.5px] font-semibold text-accent">{checkInOptionLabels[completion.option]}</div>
        )}
        {action.status === "completed" && action.notes && (
          <div className="mt-1 text-[12.5px] text-copy">{action.notes}</div>
        )}
      </div>
      <div className="w-[90px] text-[12.5px] text-muted">{action.due}</div>
      <div className="w-[110px] text-[12.5px] text-muted">{action.assignee}</div>
      <div className="flex flex-wrap items-center gap-2">
        {action.status === "pending" ? (
          <>
            <Link
              to={`/students/${student.id}/check-in`}
              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg bg-accent-strong px-3 text-[13px] font-semibold text-canvas shadow-sm transition-colors hover:bg-accent"
            >
              Start Check-in
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            <Link
              to={`/students/${student.id}`}
              aria-label={`View student ${student.name}`}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line-strong bg-surface text-copy transition-colors hover:bg-canvas"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
            {action.type === "follow-up" && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onStatusChange(action.id, "completed")}
                aria-label={`Mark ${student.name}'s follow-up as completed`}
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span className="sr-only">Mark completed</span>
              </Button>
            )}
          </>
        ) : (
          <>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11.5px] font-semibold text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completed {completion ? (
                <time dateTime={completion.timestamp}>{completionDate.format(new Date(completion.timestamp))}</time>
              ) : action.completedOn}
            </span>
            <Button variant="ghost" size="sm" onClick={() => onStatusChange(action.id, "pending")} aria-label={`Reopen ${student.name}'s action`}>
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span className="sr-only">Reopen</span>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

export function SupportActions() {
  const { pendingCheckIns, completedCheckIns, followUps, getById, updateActionStatus, lastRecordedCheckInId } = useDemoStudents();
  const location = useLocation();
  const recordedId = location.hash === checkInRecordedHash ? lastRecordedCheckInId : null;
  const recorded = completedCheckIns.find((action) => action.id === recordedId)?.completion;
  const completed = [...completedCheckIns].sort((a, b) =>
    (b.completion?.timestamp ?? "").localeCompare(a.completion?.timestamp ?? "")
  );

  useEffect(() => {
    if (!recorded && location.hash !== completedCheckInsHash) return;
    const section = document.getElementById(completedSectionId);
    section?.focus({ preventScroll: true });
    section?.scrollIntoView({ block: "start" });
  }, [location.key, location.hash, recorded]);

  const sectionCard = (id: string, title: string, items: SessionSupportAction[], SectionIcon: typeof Inbox, subtitle: string) => (
    <Card id={id} role="region" aria-labelledby={`${id}-title`} tabIndex={-1} className="scroll-mt-4 overflow-hidden">
      <div className="flex items-center gap-3 border-b border-line/70 px-5 py-4">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <SectionIcon className="h-[18px] w-[18px]" aria-hidden="true" />
        </div>
        <div>
          <h2 id={`${id}-title`} className="text-[15px] font-bold tracking-[-0.01em] text-ink">{title}</h2>
          <p className="text-[12.5px] text-muted">{subtitle}</p>
        </div>
        <span className="ml-auto rounded-full bg-inset px-2.5 py-0.5 text-[12px] font-semibold text-copy">
          {items.length}
        </span>
      </div>
      {id === completedSectionId && recorded && (
        <div className="border-b border-accent/25 bg-accent-soft px-5 py-3 text-[13px] font-medium text-accent" role="status">
          Check-in recorded for {recorded.studentName}.
        </div>
      )}
      {items.length === 0 ? (
        <div className="px-5 py-10 text-center text-[13px] text-muted">
          Nothing here right now — all caught up.
        </div>
      ) : (
        <div className="divide-y divide-line/70">
          {items.map((action) => {
            const student = getById(action.studentId);
            return student && (
              <ActionRow
                key={action.id}
                action={action}
                student={student}
                highlighted={action.id === recordedId && Boolean(action.completion)}
                onStatusChange={updateActionStatus}
              />
            );
          })}
        </div>
      )}
    </Card>
  );

  return (
    <div className="mx-auto max-w-[1320px]">
      <PageHeader
        title="Support Actions"
        subtitle="Demo support activity. Staff decide whether to offer a voluntary check-in."
        right={
          <div className="flex items-center gap-2 rounded-xl border border-line bg-surface px-3.5 py-2 shadow-card">
            <ClipboardList className="h-4 w-4 text-accent" aria-hidden="true" />
            <span className="text-[12.5px] font-medium text-copy">
              {pendingCheckIns.length} pending · {completed.length} completed
            </span>
          </div>
        }
      />

      <div className="space-y-5">
        {sectionCard("pending-check-ins", "Pending Check-ins", pendingCheckIns, Inbox, "Human check-ins waiting to be started")}
        {sectionCard(completedSectionId, "Completed Check-ins", completed, CheckCircle2, "Recently closed check-ins and recorded outcomes")}
        {sectionCard("follow-ups", "Follow-ups", followUps, RotateCcw, "Scheduled follow-ups from earlier support actions")}

        <DisclaimerNote className="px-1">
          WellAware does not automatically contact students. Staff decide when and how to reach out. Support Priority is
          an assistive signal, not a diagnosis.
        </DisclaimerNote>
      </div>
    </div>
  );
}
