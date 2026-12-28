export const queryKeys = {
  students: ["students"] as const,
  student: (id: string) => ["students", id] as const,
  tutors: ["tutors"] as const,
  tutor: (id: string) => ["tutors", id] as const,
  classes: ["classes"] as const,
  class: (id: string) => ["classes", id] as const,
  sessions: (classId?: string) => ["sessions", classId ?? "all"] as const,
}
