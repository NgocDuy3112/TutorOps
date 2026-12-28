export type Student = {
  id: string
  firstName: string
  lastName: string
  email: string
  phone: string
  subjects: string[]
  status: "active" | "inactive" | "archived"
  notes: string | null
  createdAt: string
  updatedAt: string
}

export type Tutor = {
  id: string
  firstName: string
  lastName: string
  email: string
  subjects: string[]
  createdAt: string
  updatedAt: string
}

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

export type ClassSession = {
  id: string
  classId: string
  date: string
  startTime: string
  endTime: string
  status: "scheduled" | "taught" | "cancelled"
  note: string | null
}

export type ClassPayload = {
  name?: string
  subject?: string | null
  defaultPriceVnd?: number | null
  schedules?: ScheduleSlot[]
  studentIds?: string[]
  note?: string | null
}

const students: Student[] = [
  {
    id: "s1",
    firstName: "An",
    lastName: "Nguyễn",
    email: "an.nguyen@example.com",
    phone: "0901234567",
    subjects: ["Toán"],
    status: "active",
    notes: "Lớp 10, nền tảng tốt.",
    createdAt: "2026-09-01T08:00:00.000Z",
    updatedAt: "2026-10-01T08:00:00.000Z",
  },
  {
    id: "s2",
    firstName: "Bình",
    lastName: "Trần",
    email: "binh.tran@example.com",
    phone: "0902345678",
    subjects: ["Toán", "Lý"],
    status: "active",
    notes: null,
    createdAt: "2026-09-05T08:00:00.000Z",
    updatedAt: "2026-10-02T08:00:00.000Z",
  },
  {
    id: "s3",
    firstName: "Chi",
    lastName: "Lê",
    email: "chi.le@example.com",
    phone: "0903456789",
    subjects: ["Hóa"],
    status: "active",
    notes: "Ôn thi đại học.",
    createdAt: "2026-09-10T08:00:00.000Z",
    updatedAt: "2026-10-03T08:00:00.000Z",
  },
  {
    id: "s4",
    firstName: "Dũng",
    lastName: "Phạm",
    email: "dung.pham@example.com",
    phone: "0904567890",
    subjects: ["Toán"],
    status: "inactive",
    notes: "Tạm nghỉ đến hết tháng.",
    createdAt: "2026-08-20T08:00:00.000Z",
    updatedAt: "2026-09-20T08:00:00.000Z",
  },
]

const tutors: Tutor[] = [
  {
    id: "t1",
    firstName: "Minh",
    lastName: "Trần",
    email: "minh.tran@example.com",
    subjects: ["Toán", "Lý"],
    createdAt: "2026-08-01T08:00:00.000Z",
    updatedAt: "2026-09-01T08:00:00.000Z",
  },
  {
    id: "t2",
    firstName: "Lan",
    lastName: "Võ",
    email: "lan.vo@example.com",
    subjects: ["Hóa"],
    createdAt: "2026-08-15T08:00:00.000Z",
    updatedAt: "2026-09-10T08:00:00.000Z",
  },
]

const classes: TutorClass[] = [
  {
    id: "c1",
    name: "Toán 10 - Tối thứ 3",
    subject: "Toán",
    defaultPriceVnd: 150000,
    schedules: [{ weekday: 2, startTime: "18:00", endTime: "19:30" }],
    studentIds: ["s1", "s2"],
    note: null,
  },
  {
    id: "c2",
    name: "Luyện thi Đại học",
    subject: "Toán",
    defaultPriceVnd: 200000,
    schedules: [
      { weekday: 6, startTime: "08:00", endTime: "10:00" },
      { weekday: 0, startTime: "08:00", endTime: "10:00" },
    ],
    studentIds: ["s1", "s3"],
    note: null,
  },
  {
    id: "c3",
    name: "Hóa cơ bản",
    subject: "Hóa",
    defaultPriceVnd: 150000,
    schedules: [],
    studentIds: ["s3"],
    note: "Chưa cố định lịch.",
  },
]

const cancelledSessionIds = new Set<string>()
let classSequence = 4

const dateKey = (date: Date) => {
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, "0")
  const day = String(date.getDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

export function listStudents(): Student[] {
  return students
}

export function getStudent(id: string): Student | null {
  return students.find((item) => item.id === id) ?? null
}

export function listTutors(): Tutor[] {
  return tutors
}

export function getTutor(id: string): Tutor | null {
  return tutors.find((item) => item.id === id) ?? null
}

export function listClasses(): TutorClass[] {
  return classes
}

export function getClass(id: string): TutorClass | null {
  return classes.find((item) => item.id === id) ?? null
}

export function createClass(payload: ClassPayload): TutorClass {
  const item: TutorClass = {
    id: `c${classSequence}`,
    name: payload.name ?? "",
    subject: payload.subject ?? null,
    defaultPriceVnd: payload.defaultPriceVnd ?? null,
    schedules: payload.schedules ?? [],
    studentIds: payload.studentIds ?? [],
    note: payload.note ?? null,
  }
  classSequence += 1
  classes.push(item)
  return item
}

export function updateClass(
  id: string,
  payload: ClassPayload,
): TutorClass | null {
  const item = classes.find((entry) => entry.id === id)
  if (!item) return null
  if (payload.name !== undefined) item.name = payload.name
  if (payload.subject !== undefined) item.subject = payload.subject
  if (payload.defaultPriceVnd !== undefined) {
    item.defaultPriceVnd = payload.defaultPriceVnd
  }
  if (payload.schedules !== undefined) item.schedules = payload.schedules
  if (payload.studentIds !== undefined) item.studentIds = payload.studentIds
  if (payload.note !== undefined) item.note = payload.note
  return item
}

export function listSessions(classId?: string): ClassSession[] {
  const sessions: ClassSession[] = []
  const start = new Date()
  start.setHours(0, 0, 0, 0)

  for (let offset = 0; offset < 28; offset += 1) {
    const date = new Date(start)
    date.setDate(start.getDate() + offset)
    const key = dateKey(date)

    for (const item of classes) {
      if (classId && item.id !== classId) continue
      for (const slot of item.schedules) {
        if (slot.weekday !== date.getDay()) continue
        const id = `${item.id}__${key}__${slot.startTime}`
        sessions.push({
          id,
          classId: item.id,
          date: key,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: cancelledSessionIds.has(id) ? "cancelled" : "scheduled",
          note: null,
        })
      }
    }
  }

  return sessions.sort((left, right) =>
    `${left.date}${left.startTime}`.localeCompare(
      `${right.date}${right.startTime}`,
    ),
  )
}

export function cancelSession(sessionId: string): ClassSession | null {
  const session = listSessions().find((item) => item.id === sessionId)
  if (!session) return null
  cancelledSessionIds.add(sessionId)
  return { ...session, status: "cancelled" }
}
