export const FORUM_NAME = "Summit Forum";
export const CHAPTER_NAME = "EO Midwest";
export const SAMPLE_URL = "summit-forum.example";

export const MEMBERS = [
  { name: "Alex Rivera", role: "Moderator", initials: "AR" },
  { name: "Jordan Lee", role: "Parking Lot Manager", initials: "JL" },
  { name: "Morgan Patel", role: "Timekeeper", initials: "MP" },
  { name: "Taylor Kim", role: "Treasurer", initials: "TK" },
  { name: "Casey Brooks", role: "Retreat Coordinator", initials: "CB" },
  { name: "Sam Chen", role: "Goal Tracker", initials: "SC" },
  { name: "Riley Nguyen", role: "Learning Czar", initials: "RN" },
] as const;

export const AGENDA = [
  { time: "12:00 PM", title: "Opening / check-in", block: "EQ" as const, duration: "10m" },
  { time: "12:10 PM", title: "EQ Clearing round", block: "EQ" as const, duration: "5m" },
  { time: "12:15 PM", title: "5% Reflections", block: "EQ" as const, duration: "49m" },
  { time: "1:04 PM", title: "Deep Dive · Morgan Patel", block: "EQ" as const, duration: "45m" },
  { time: "1:49 PM", title: "Break", block: "EQ" as const, duration: "10m" },
  { time: "1:59 PM", title: "Open Coaching / Round Table", block: "IQ" as const, duration: "90m" },
  { time: "3:29 PM", title: "Rapid Fire", block: "IQ" as const, duration: "20m" },
  { time: "3:49 PM", title: "Closing", block: "IQ" as const, duration: "10m" },
] as const;
