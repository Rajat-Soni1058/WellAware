import { createContext, useCallback, useContext, useMemo, useReducer, type ReactNode } from "react";
import { getStudentPriority, students as baseStudents, supportActions } from "@/data/students";
import type { PriorityLevel, Student, SupportAction } from "@/data/students";
import { checkInOptionLabels, type CheckInOption } from "@/data/checkIns";

export interface SessionSupportAction extends Omit<SupportAction, "priority"> {
  priority?: PriorityLevel;
  createdAt?: string;
  completedAt?: string;
  completion?: {
    studentName: string;
    studentNumber: string;
    option: CheckInOption;
    timestamp: string;
  };
}

interface DemoStudentsContextValue {
  organizationName: string | null;
  signIn: (organizationName: string) => void;
  resetDemoData: () => void;
  signOut: () => void;
  updateStudentPriority: (studentId: string, priority: PriorityLevel) => void;
  /** All students: seeded demo data + students added at runtime via Analyze Student. */
  allStudents: Student[];
  /** Look up a student by id across seeded + runtime-added students. */
  getById: (id: string) => Student | undefined;
  /** Register (or update) a student created from the Analyze Student page. Returns the id used. */
  addStudent: (student: Omit<Student, "id" | "initials" | "avatarTone" | "keySignals" | "lastUpdated" | "timeline" | "advisor" | "hostelResident"> & Partial<Pick<Student, "id">>) => string;
  pendingStudents: Student[];
  pendingCheckIns: SessionSupportAction[];
  completedCheckIns: SessionSupportAction[];
  followUps: SessionSupportAction[];
  checkInChoices: Partial<Record<string, CheckInOption>>;
  lastRecordedCheckInId: string | null;
  selectCheckInOption: (studentId: string, option: CheckInOption | null) => void;
  recordCheckIn: (studentId: string) => string | undefined;
  updateActionStatus: (id: string, status: SessionSupportAction["status"]) => void;
}

interface SessionState {
  organizationName: string | null;
  students: Student[];
  actions: SessionSupportAction[];
  checkInChoices: Partial<Record<string, CheckInOption>>;
  lastRecordedCheckInId: string | null;
}

type SessionEvent =
  | { type: "signIn"; organizationName: string }
  | { type: "resetDemoData" }
  | { type: "signOut" }
  | { type: "updateStudentPriority"; studentId: string; priority: PriorityLevel }
  | { type: "saveStudent"; student: Student; createdAt: string }
  | { type: "selectOption"; studentId: string; option: CheckInOption | null }
  | { type: "recordCheckIn"; studentId: string; timestamp: string }
  | { type: "updateActionStatus"; id: string; status: SessionSupportAction["status"]; completedOn: string; completedAt: string };

function createSession(): SessionState {
  return {
    organizationName: null,
    students: structuredClone(baseStudents),
    actions: supportActions.map((action) => ({ ...action })),
    checkInChoices: {},
    lastRecordedCheckInId: null,
  };
}

function newCheckIn(student: Student, createdAt?: string): SessionSupportAction {
  const priority = getStudentPriority(student);
  return {
    id: `check-in-${student.id}`,
    studentId: student.id,
    type: "check-in",
    status: "pending",
    recommended: "Voluntary check-in",
    due: "Unscheduled",
    assignee: "Support Team",
    priority,
    createdAt,
  };
}

function normalizedStudentId(studentId: string) {
  return studentId.trim().toLocaleLowerCase();
}

function sameStudentFallback(
  a: Pick<Student, "name" | "program" | "year">,
  b: Pick<Student, "name" | "program" | "year">
) {
  return a.name.trim().toLocaleLowerCase() === b.name.trim().toLocaleLowerCase()
    && a.program.trim().toLocaleLowerCase() === b.program.trim().toLocaleLowerCase()
    && a.year === b.year;
}

function upsertAction(actions: SessionSupportAction[], action: SessionSupportAction) {
  if (actions.some((item) => item.id === action.id)) {
    return actions.map((item) => item.id === action.id ? action : item);
  }
  return [...actions, action];
}

function getCheckIn(state: SessionState, studentId: string) {
  return state.actions.find((action) => action.type === "check-in" && action.studentId === studentId);
}

function prepareCheckIn(state: SessionState, studentId: string) {
  const student = state.students.find((item) => item.id === studentId);
  const option = state.checkInChoices[studentId];
  const existing = getCheckIn(state, studentId);
  if (!student || !option || !Object.prototype.hasOwnProperty.call(checkInOptionLabels, option) || existing?.status === "completed") {
    return undefined;
  }
  return { student, option, action: existing ?? newCheckIn(student) };
}

function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case "resetDemoData":
      return { ...createSession(), organizationName: state.organizationName };
    case "signOut":
      return createSession();
    case "updateStudentPriority": {
      const student = state.students.find((item) => item.id === event.studentId);
      if (!student || getStudentPriority(student) === event.priority) return state;
      return {
        ...state,
        students: state.students.map((item) =>
          item.id === event.studentId ? { ...item, supportPriority: event.priority } : item
        ),
      };
    }
    case "signIn":
      return event.organizationName ? { ...state, organizationName: event.organizationName } : state;
    case "saveStudent": {
      const { student } = event;
      const inputStudentId = normalizedStudentId(student.studentId);
      const existing = state.students.find((item) =>
        item.id === student.id
        || (inputStudentId ? normalizedStudentId(item.studentId) === inputStudentId : sameStudentFallback(item, student))
      );
      const savedStudent = existing ? { ...student, id: existing.id } : student;
      const students = existing
        ? state.students.map((item) => item.id === existing.id ? savedStudent : item)
        : [...state.students, savedStudent];
      const priority = getStudentPriority(savedStudent);
      const actions = existing
        ? state.actions.map((action) =>
            action.studentId === existing.id && action.status === "pending" && priority
              ? { ...action, priority }
              : action
          )
        : [...state.actions, newCheckIn(savedStudent, event.createdAt)];
      return {
        ...state,
        students,
        actions,
      };
    }
    case "selectOption": {
      const { studentId, option } = event;
      if (!state.students.some((student) => student.id === studentId) || getCheckIn(state, studentId)?.status === "completed") {
        return state;
      }
      const checkInChoices = { ...state.checkInChoices };
      if (option) checkInChoices[studentId] = option;
      else delete checkInChoices[studentId];
      return { ...state, checkInChoices };
    }
    case "recordCheckIn": {
      const draft = prepareCheckIn(state, event.studentId);
      if (!draft) return state;
      const { student, option, action } = draft;
      const checkInChoices = { ...state.checkInChoices };
      delete checkInChoices[student.id];
      return {
        ...state,
        checkInChoices,
        lastRecordedCheckInId: action.id,
        actions: upsertAction(state.actions, {
          ...action,
          status: "completed",
          completedAt: event.timestamp,
          completion: {
            studentName: student.name,
            studentNumber: student.studentId,
            option,
            timestamp: event.timestamp,
          },
        }),
      };
    }
    case "updateActionStatus": {
      const { id, status, completedOn, completedAt } = event;
      const action = state.actions.find((item) => item.id === id);
      if (!action || action.status === status || (action.type === "check-in" && status === "completed")) return state;
      return {
        ...state,
        lastRecordedCheckInId: state.lastRecordedCheckInId === id ? null : state.lastRecordedCheckInId,
        actions: upsertAction(state.actions, {
          ...action,
          status,
          completedOn: status === "completed" ? completedOn : undefined,
          completedAt: status === "completed" ? completedAt : undefined,
          completion: undefined,
        }),
      };
    }
  }
}

const DemoStudentsContext = createContext<DemoStudentsContextValue | null>(null);

const avatarTones: Student["avatarTone"][] = ["teal", "sky", "violet", "amber", "slate", "rose"];
const advisors = ["Dr. Meera Iyer", "Dr. Anand Rao", "Dr. Kavita Menon"];

export function DemoStudentsProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(sessionReducer, undefined, createSession);

  const addStudent = useCallback<DemoStudentsContextValue["addStudent"]>((input) => {
    const slug = `${input.name}-${input.program}-${input.year}`
      .trim()
      .toLocaleLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const normalizedId = normalizedStudentId(input.studentId);
    const existing = state.students.find((student) =>
      normalizedId
        ? normalizedStudentId(student.studentId) === normalizedId
        : input.id
          ? student.id === input.id
          : sameStudentFallback(student, input)
    );
    const studentId = input.studentId.trim() || existing?.studentId || `AN-${slug.toLocaleUpperCase() || "STUDENT"}`;
    const id = existing?.id ?? input.id ?? `analyzed-${slug || "student"}`;
    const createdAt = new Date().toISOString();

    const student: Student = {
      ...input,
      id,
      studentId,
      initials: input.name
        .split(/\s+/)
        .map((part) => part[0])
        .join("")
        .slice(0, 2)
        .toUpperCase(),
      avatarTone: avatarTones[Math.floor(Math.random() * avatarTones.length)],
      keySignals: [
        ...(input.attendance_change <= -10 ? [`Attendance ↓ ${Math.abs(input.attendance_change)}%`] : []),
        ...(input.missed_assignments > 0 ? [`${input.missed_assignments} missed assignments`] : []),
        ...(input.engagement_change <= -8 ? [`Engagement ↓ ${Math.abs(input.engagement_change)}%`] : []),
        ...(input.attendance_change > -10 && input.missed_assignments === 0 && input.engagement_change > -8 ? ["Stable"] : []),
      ].slice(0, 3) as string[],
      lastUpdated: "Just now",
      advisor: advisors[Math.floor(Math.random() * advisors.length)],
      hostelResident: false,
      supportPriority: input.supportPriority,
      timeline: [
        { week: "Week 1", label: "Analyzed via form entry", detail: `Attendance ${input.attendance_rate}%`, status: "stable" },
        { week: "Week 2", label: "Demo entry", detail: "Values entered by support staff", status: "watch" },
        { week: "Week 3", label: "Demo entry", detail: "Values entered by support staff", status: "watch" },
        { week: "Week 4", label: "Analyzed via form entry", detail: `Completion ${input.assignment_completion}%`, status: "active" },
      ],
    };

    dispatch({ type: "saveStudent", student, createdAt });
    return id;
  }, [state.students]);

  const getById = useCallback(
    (id: string) => state.students.find((student) => student.id === id),
    [state.students]
  );

  const updateStudentPriority = useCallback<DemoStudentsContextValue["updateStudentPriority"]>(
    (studentId, priority) => dispatch({ type: "updateStudentPriority", studentId, priority }),
    []
  );

  const value = useMemo<DemoStudentsContextValue>(() => {
    const pendingCheckIns = state.actions.filter((action) => action.type === "check-in" && action.status === "pending");
    const pendingIds = new Set(pendingCheckIns.map((action) => action.studentId));
    return {
      organizationName: state.organizationName,
      signIn: (organizationName) => dispatch({ type: "signIn", organizationName: organizationName.trim() }),
      resetDemoData: () => dispatch({ type: "resetDemoData" }),
      signOut: () => dispatch({ type: "signOut" }),
      updateStudentPriority,
      allStudents: state.students,
      getById,
      addStudent,
      pendingStudents: state.students.filter((student) => pendingIds.has(student.id)),
      pendingCheckIns,
      completedCheckIns: state.actions.filter((action) => action.type === "check-in" && action.status === "completed"),
      followUps: state.actions.filter((action) => action.type === "follow-up"),
      checkInChoices: state.checkInChoices,
      lastRecordedCheckInId: state.lastRecordedCheckInId,
      selectCheckInOption: (studentId, option) => dispatch({ type: "selectOption", studentId, option }),
      recordCheckIn: (studentId) => {
        const draft = prepareCheckIn(state, studentId);
        if (!draft) return undefined;
        dispatch({ type: "recordCheckIn", studentId, timestamp: new Date().toISOString() });
        return draft.action.id;
      },
      updateActionStatus: (id, status) => dispatch({
        type: "updateActionStatus",
        id,
        status,
        completedOn: new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date()),
        completedAt: new Date().toISOString(),
      }),
    };
  }, [state, getById, addStudent, updateStudentPriority]);

  return <DemoStudentsContext.Provider value={value}>{children}</DemoStudentsContext.Provider>;
}

export function useDemoStudents(): DemoStudentsContextValue {
  const ctx = useContext(DemoStudentsContext);
  if (!ctx) throw new Error("useDemoStudents must be used within DemoStudentsProvider");
  return ctx;
}
