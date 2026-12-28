import { apiRequest } from "./client"

export type ScheduleSlot = {
  weekday: number
  startTime: string
  endTime: string
}

export type TutorClass = {
  id: string
  name: string
  subject: string | null
  defaultPriceVnd: number | null
  schedules: ScheduleSlot[]
  studentIds: string[]
  note: string | null
}

export type SessionStatus = "scheduled" | "taught" | "cancelled"

export type ClassSession = {
  id: string
  classId: string
  date: string
  startTime: string
  endTime: string
  status: SessionStatus
  note: string | null
}

export type ClassInput = {
  name: string
  subject?: string | null
  defaultPriceVnd?: number | null
  schedules?: ScheduleSlot[]
  studentIds?: string[]
  note?: string | null
}

export function listClasses(): Promise<TutorClass[]> {
  return apiRequest<TutorClass[]>("/classes")
}

export function getClass(id: string): Promise<TutorClass> {
  return apiRequest<TutorClass>(`/classes/${id}`)
}

export function createClass(input: ClassInput): Promise<TutorClass> {
  return apiRequest<TutorClass>("/classes", {
    method: "POST",
    body: JSON.stringify(input),
  })
}

export function updateClass(
  id: string,
  input: Partial<ClassInput>,
): Promise<TutorClass> {
  return apiRequest<TutorClass>(`/classes/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  })
}

export function listSessions(classId?: string): Promise<ClassSession[]> {
  const query = classId ? `?classId=${encodeURIComponent(classId)}` : ""
  return apiRequest<ClassSession[]>(`/sessions${query}`)
}

export function cancelSession(id: string): Promise<ClassSession> {
  return apiRequest<ClassSession>(`/sessions/${encodeURIComponent(id)}/cancel`, {
    method: "POST",
  })
}
