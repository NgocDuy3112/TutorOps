import type { ScheduleSlot, SessionStatus } from "@/api/classes"
import type { Student } from "@/api/students"
import type { Tutor } from "@/api/tutors"

const WEEKDAYS = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"]

export function formatVnd(value: number | null): string {
  if (value == null) return "—"
  return new Intl.NumberFormat("vi-VN").format(value) + " ₫"
}

export function formatSlot(slot: ScheduleSlot): string {
  return `${WEEKDAYS[slot.weekday] ?? ""} ${slot.startTime}–${slot.endTime}`
}

export function formatSchedules(slots: ScheduleSlot[]): string {
  if (slots.length === 0) return "Chưa có lịch"
  return slots.map(formatSlot).join(", ")
}

export function formatDateKey(key: string): string {
  const [year, month, day] = key.split("-").map(Number)
  const date = new Date(year, month - 1, day)
  return new Intl.DateTimeFormat("vi-VN", {
    weekday: "short",
    day: "2-digit",
    month: "2-digit",
  }).format(date)
}

export function todayKey(): string {
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, "0")
  const day = String(now.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function fullName(person: Pick<Student | Tutor, "firstName" | "lastName">): string {
  return `${person.lastName} ${person.firstName}`.trim()
}

export const SESSION_STATUS_LABEL: Record<SessionStatus, string> = {
  scheduled: "Dự kiến",
  taught: "Đã dạy",
  cancelled: "Đã huỷ",
}
