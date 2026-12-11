export const checkInOptionLabels = {
  advisor: "Talk to my advisor",
  explore: "Explore support options",
  "not-now": "Not right now",
} as const;

export type CheckInOption = keyof typeof checkInOptionLabels;

export const completedCheckInsHash = "#completed-check-ins";
export const checkInRecordedHash = "#check-in-recorded";
