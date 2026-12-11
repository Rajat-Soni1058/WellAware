import type { Student, StudentFeatures } from "@/data/students";

interface SignalRule {
  feature: keyof StudentFeatures;
  unit: string;
  matches: (student: StudentFeatures) => boolean;
}

// Attendance, engagement and missed assignments use the existing demo flag rules.
// The other cutoffs flag low completion, grade drops and repeated absences or delays.
// These are demo review criteria and are independent of the ML priority threshold.
export const earlySignalRules = {
  attendance: {
    feature: "attendance_change",
    unit: " pts",
    matches: (student) => student.attendance_change <= -10,
  },
  assignments: {
    feature: "assignment_completion",
    unit: "%",
    matches: (student) => student.assignment_completion < 70 || student.missed_assignments > 0,
  },
  grades: {
    feature: "grade_change",
    unit: " pts",
    matches: (student) => student.grade_change <= -5,
  },
  engagement: {
    feature: "engagement_change",
    unit: " pts",
    matches: (student) => student.engagement_change <= -8,
  },
  missed: {
    feature: "classes_missed",
    unit: "",
    matches: (student) => student.classes_missed >= 4,
  },
  late: {
    feature: "late_submissions",
    unit: "",
    matches: (student) => student.late_submissions >= 2,
  },
} satisfies Record<string, SignalRule>;

type SignalKey = keyof typeof earlySignalRules;

export function hasMultipleEarlySignals(student: StudentFeatures) {
  return Object.values(earlySignalRules).filter((rule) => rule.matches(student)).length > 1;
}

export function summarizeEarlySignal(students: Student[], key: SignalKey) {
  const rule = earlySignalRules[key];
  return {
    count: students.filter(rule.matches).length,
    unit: rule.unit,
    distribution: students
      .map((student) => ({
        student: student.name,
        value: student[rule.feature],
        missedAssignments: student.missed_assignments,
      }))
      .sort((a, b) => a.value - b.value),
  };
}
