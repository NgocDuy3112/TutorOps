import type { Pool } from "pg"
import { createPool, ensureSessionSchema, isUuid } from "./db.ts"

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

const memoryStudents: Student[] = [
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

const memoryTutors: Tutor[] = [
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

const memoryClasses: TutorClass[] = [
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

const memoryCancelledSessions = new Set<string>()
let classSequence = 4
let useDb = false
let pool: Pool | null = null

pool = createPool()
if (pool) {
  let connected = false
  for (let attempt = 1; attempt <= 10; attempt += 1) {
    try {
      await pool.query("select 1")
      await ensureSessionSchema(pool)
      connected = true
      break
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 1000))
    }
  }
  if (connected) {
    useDb = true
    console.log("Using Postgres data source")
  } else {
    console.log("Postgres unavailable, using in-memory data")
    const failedPool = pool
    pool = null
    await failedPool.end().catch(() => undefined)
  }
}

function splitName(name: string): { firstName: string; lastName: string } {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length <= 1) return { firstName: parts[0] ?? "", lastName: "" }
  return {
    firstName: parts[parts.length - 1],
    lastName: parts.slice(0, -1).join(" "),
  }
}

function iso(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : new Date(value).toISOString()
}

function dateKeyOf(date: Date): string {
  const year = date.getUTCFullYear()
  const month = String(date.getUTCMonth() + 1).padStart(2, "0")
  const day = String(date.getUTCDate()).padStart(2, "0")
  return `${year}-${month}-${day}`
}

function vietnamToday(): Date {
  const shifted = new Date(Date.now() + 7 * 60 * 60 * 1000)
  return new Date(
    Date.UTC(
      shifted.getUTCFullYear(),
      shifted.getUTCMonth(),
      shifted.getUTCDate(),
    ),
  )
}

function buildSessionsFromSchedules(
  sources: Array<{
    classId: string
    schedules: ScheduleSlot[]
  }>,
  cancelledIds: Set<string>,
): ClassSession[] {
  const sessions: ClassSession[] = []
  const start = vietnamToday()
  for (let offset = 0; offset < 28; offset += 1) {
    const date = new Date(start)
    date.setUTCDate(start.getUTCDate() + offset)
    const key = dateKeyOf(date)
    const weekday = date.getUTCDay()
    for (const item of sources) {
      for (const slot of item.schedules) {
        if (slot.weekday !== weekday) continue
        const id = `${item.classId}__${key}__${slot.startTime}`
        sessions.push({
          id,
          classId: item.classId,
          date: key,
          startTime: slot.startTime,
          endTime: slot.endTime,
          status: cancelledIds.has(id) ? "cancelled" : "scheduled",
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

type ClassRow = {
  id: string
  name: string
  subject: string | null
  default_price_vnd: string | number | null
  note: string | null
  schedules: ScheduleSlot[]
  student_ids: string[]
}

function mapClassRow(row: ClassRow): TutorClass {
  return {
    id: row.id,
    name: row.name,
    subject: row.subject,
    defaultPriceVnd:
      row.default_price_vnd == null ? null : Number(row.default_price_vnd),
    schedules: row.schedules ?? [],
    studentIds: row.student_ids ?? [],
    note: row.note,
  }
}

const CLASS_SELECT = `
  SELECT c.id, c.name, c.subject, c.default_price_vnd, c.note,
    COALESCE(
      jsonb_agg(DISTINCT jsonb_build_object(
        'weekday', cs.weekday,
        'startTime', to_char(cs.start_time, 'HH24:MI'),
        'endTime', to_char(cs.end_time, 'HH24:MI')
      )) FILTER (WHERE cs.id IS NOT NULL),
      '[]'::jsonb
    ) AS schedules,
    COALESCE(
      array_agg(DISTINCT cst.student_id::text) FILTER (WHERE cst.student_id IS NOT NULL),
      '{}'
    ) AS student_ids
  FROM classes c
  LEFT JOIN class_schedules cs ON cs.class_id = c.id
  LEFT JOIN class_students cst ON cst.class_id = c.id
  WHERE c.deleted_at IS NULL
`

export async function listStudents(): Promise<Student[]> {
  if (!useDb || !pool) return memoryStudents
  const { rows } = await pool.query<{
    id: string
    name: string
    parent_phone: string | null
    created_at: Date
    updated_at: Date
    subjects: string[]
  }>(`
    SELECT s.id, s.name, s.parent_phone, s.created_at, s.updated_at,
      COALESCE(
        array_agg(DISTINCT c.subject) FILTER (WHERE c.subject IS NOT NULL),
        '{}'
      ) AS subjects
    FROM students s
    LEFT JOIN class_students cst ON cst.student_id = s.id
    LEFT JOIN classes c ON c.id = cst.class_id AND c.deleted_at IS NULL
    WHERE s.deleted_at IS NULL
    GROUP BY s.id
    ORDER BY s.created_at
  `)
  return rows.map((row) => ({
    id: row.id,
    ...splitName(row.name),
    email: "",
    phone: row.parent_phone ?? "",
    subjects: row.subjects ?? [],
    status: "active",
    notes: null,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  }))
}

export async function getStudent(id: string): Promise<Student | null> {
  if (!useDb || !pool) {
    return memoryStudents.find((item) => item.id === id) ?? null
  }
  if (!isUuid(id)) return null
  const { rows } = await pool.query<{
    id: string
    name: string
    parent_phone: string | null
    created_at: Date
    updated_at: Date
    subjects: string[]
  }>(
    `
    SELECT s.id, s.name, s.parent_phone, s.created_at, s.updated_at,
      COALESCE(
        array_agg(DISTINCT c.subject) FILTER (WHERE c.subject IS NOT NULL),
        '{}'
      ) AS subjects
    FROM students s
    LEFT JOIN class_students cst ON cst.student_id = s.id
    LEFT JOIN classes c ON c.id = cst.class_id AND c.deleted_at IS NULL
    WHERE s.deleted_at IS NULL AND s.id = $1
    GROUP BY s.id
    `,
    [id],
  )
  const row = rows[0]
  if (!row) return null
  return {
    id: row.id,
    ...splitName(row.name),
    email: "",
    phone: row.parent_phone ?? "",
    subjects: row.subjects ?? [],
    status: "active",
    notes: null,
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  }
}

export async function listTutors(): Promise<Tutor[]> {
  if (!useDb || !pool) return memoryTutors
  const { rows } = await pool.query<{
    id: string
    email: string
    full_name: string | null
    created_at: Date
    updated_at: Date
    subjects: string[]
  }>(`
    SELECT u.id, u.email, u.full_name, u.created_at, u.updated_at,
      COALESCE(
        array_agg(DISTINCT c.subject) FILTER (WHERE c.subject IS NOT NULL),
        '{}'
      ) AS subjects
    FROM users u
    LEFT JOIN classes c ON c.teacher_id = u.id AND c.deleted_at IS NULL
    WHERE u.deleted_at IS NULL AND u.role = 'teacher'
    GROUP BY u.id
    ORDER BY u.created_at
  `)
  return rows.map((row) => ({
    id: row.id,
    ...splitName(row.full_name || row.email.split("@")[0]),
    email: row.email,
    subjects: row.subjects ?? [],
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  }))
}

export async function getTutor(id: string): Promise<Tutor | null> {
  if (!useDb || !pool) {
    return memoryTutors.find((item) => item.id === id) ?? null
  }
  if (!isUuid(id)) return null
  const { rows } = await pool.query<{
    id: string
    email: string
    full_name: string | null
    created_at: Date
    updated_at: Date
    subjects: string[]
  }>(
    `
    SELECT u.id, u.email, u.full_name, u.created_at, u.updated_at,
      COALESCE(
        array_agg(DISTINCT c.subject) FILTER (WHERE c.subject IS NOT NULL),
        '{}'
      ) AS subjects
    FROM users u
    LEFT JOIN classes c ON c.teacher_id = u.id AND c.deleted_at IS NULL
    WHERE u.deleted_at IS NULL AND u.role = 'teacher' AND u.id = $1
    GROUP BY u.id
    `,
    [id],
  )
  const row = rows[0]
  if (!row) return null
  return {
    id: row.id,
    ...splitName(row.full_name || row.email.split("@")[0]),
    email: row.email,
    subjects: row.subjects ?? [],
    createdAt: iso(row.created_at),
    updatedAt: iso(row.updated_at),
  }
}

export async function listClasses(): Promise<TutorClass[]> {
  if (!useDb || !pool) return memoryClasses
  const { rows } = await pool.query<ClassRow>(
    `${CLASS_SELECT} GROUP BY c.id ORDER BY c.created_at`,
  )
  return rows.map(mapClassRow)
}

export async function getClass(id: string): Promise<TutorClass | null> {
  if (!useDb || !pool) {
    return memoryClasses.find((item) => item.id === id) ?? null
  }
  if (!isUuid(id)) return null
  const { rows } = await pool.query<ClassRow>(
    `${CLASS_SELECT} AND c.id = $1 GROUP BY c.id`,
    [id],
  )
  const row = rows[0]
  return row ? mapClassRow(row) : null
}

async function firstTeacherId(client: Pool): Promise<string> {
  const { rows } = await client.query<{ id: string }>(
    `SELECT id FROM users
     WHERE deleted_at IS NULL AND role = 'teacher'
     ORDER BY created_at LIMIT 1`,
  )
  if (!rows[0]) {
    throw new Error("Chưa có tài khoản giáo viên trong cơ sở dữ liệu.")
  }
  return rows[0].id
}

async function insertSchedules(
  client: Pool,
  classId: string,
  teacherId: string,
  schedules: ScheduleSlot[],
): Promise<void> {
  for (const slot of schedules) {
    await client.query(
      `INSERT INTO class_schedules (class_id, teacher_id, weekday, start_time, end_time)
       VALUES ($1, $2, $3, $4, $5)`,
      [classId, teacherId, slot.weekday, slot.startTime, slot.endTime],
    )
  }
}

export async function createClass(payload: ClassPayload): Promise<TutorClass> {
  if (!useDb || !pool) {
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
    memoryClasses.push(item)
    return item
  }

  const client = pool
  const teacherId = await firstTeacherId(client)
  let classId: string
  try {
    const { rows } = await client.query<{ id: string }>(
      `INSERT INTO classes (teacher_id, name, subject, default_price_vnd, note)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [
        teacherId,
        payload.name ?? "",
        payload.subject ?? null,
        payload.defaultPriceVnd ?? null,
        payload.note ?? null,
      ],
    )
    classId = rows[0].id
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("Tên lớp đã tồn tại.")
    }
    throw error
  }

  if (payload.schedules && payload.schedules.length > 0) {
    await insertSchedules(client, classId, teacherId, payload.schedules)
  }
  if (payload.studentIds && payload.studentIds.length > 0) {
    for (const studentId of payload.studentIds) {
      await client.query(
        `INSERT INTO class_students (class_id, student_id, teacher_id)
         VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [classId, studentId, teacherId],
      )
    }
  }
  const created = await getClass(classId)
  if (!created) throw new Error("Không tạo được lớp.")
  return created
}

export async function updateClass(
  id: string,
  payload: ClassPayload,
): Promise<TutorClass | null> {
  if (!useDb || !pool) {
    const item = memoryClasses.find((entry) => entry.id === id)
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

  if (!isUuid(id)) return null
  const client = pool
  const { rows: existingRows } = await client.query<{
    id: string
    teacher_id: string
    name: string
    subject: string | null
    default_price_vnd: string | number | null
    note: string | null
  }>(
    `SELECT id, teacher_id, name, subject, default_price_vnd, note
     FROM classes WHERE id = $1 AND deleted_at IS NULL`,
    [id],
  )
  const existing = existingRows[0]
  if (!existing) return null

  const name = payload.name !== undefined ? payload.name : existing.name
  const subject =
    payload.subject !== undefined ? payload.subject : existing.subject
  const defaultPriceVnd =
    payload.defaultPriceVnd !== undefined
      ? payload.defaultPriceVnd
      : existing.default_price_vnd == null
        ? null
        : Number(existing.default_price_vnd)
  const note = payload.note !== undefined ? payload.note : existing.note

  try {
    await client.query(
      `UPDATE classes
       SET name = $1, subject = $2, default_price_vnd = $3, note = $4, updated_at = now()
       WHERE id = $5`,
      [name, subject, defaultPriceVnd, note, id],
    )
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "23505"
    ) {
      throw new Error("Tên lớp đã tồn tại.")
    }
    throw error
  }

  if (payload.schedules !== undefined) {
    await client.query(`DELETE FROM class_schedules WHERE class_id = $1`, [id])
    if (payload.schedules.length > 0) {
      await insertSchedules(
        client,
        id,
        existing.teacher_id,
        payload.schedules,
      )
    }
  }

  if (payload.studentIds !== undefined) {
    await client.query(`DELETE FROM class_students WHERE class_id = $1`, [id])
    for (const studentId of payload.studentIds) {
      await client.query(
        `INSERT INTO class_students (class_id, student_id, teacher_id)
         VALUES ($1, $2, $3) ON CONFLICT DO NOTHING`,
        [id, studentId, existing.teacher_id],
      )
    }
  }

  return getClass(id)
}

export async function listSessions(classId?: string): Promise<ClassSession[]> {
  if (!useDb || !pool) {
    const cancelled = new Set<string>()
    for (const session of buildSessionsFromSchedules(
      memoryClasses.map((item) => ({
        classId: item.id,
        schedules: item.schedules,
      })),
      memoryCancelledSessions,
    )) {
      if (session.status === "cancelled") cancelled.add(session.id)
    }
    return buildSessionsFromSchedules(
      memoryClasses
        .filter((item) => !classId || item.id === classId)
        .map((item) => ({ classId: item.id, schedules: item.schedules })),
      cancelled,
    )
  }

  if (classId && !isUuid(classId)) return []

  const params: string[] = []
  let filter = ""
  if (classId) {
    params.push(classId)
    filter = `AND c.id = $1`
  }

  const { rows: scheduleRows } = await pool.query<{
    class_id: string
    weekday: number
    start_time: string
    end_time: string
  }>(
    `SELECT cs.class_id, cs.weekday,
       to_char(cs.start_time, 'HH24:MI') AS start_time,
       to_char(cs.end_time, 'HH24:MI') AS end_time
     FROM class_schedules cs
     JOIN classes c ON c.id = cs.class_id
     WHERE c.deleted_at IS NULL ${filter}`,
    params,
  )

  const { rows: cancelRows } = await pool.query<{ id: string }>(
    `SELECT id FROM class_session_cancellations`,
  )
  const cancelledIds = new Set(cancelRows.map((row) => row.id))

  const grouped = new Map<string, ScheduleSlot[]>()
  for (const row of scheduleRows) {
    const list = grouped.get(row.class_id) ?? []
    list.push({
      weekday: Number(row.weekday),
      startTime: row.start_time,
      endTime: row.end_time,
    })
    grouped.set(row.class_id, list)
  }

  const sources = Array.from(grouped.entries()).map(([id, schedules]) => ({
    classId: id,
    schedules,
  }))
  return buildSessionsFromSchedules(sources, cancelledIds)
}

export async function cancelSession(
  sessionId: string,
): Promise<ClassSession | null> {
  if (!useDb || !pool) {
    const session = (await listSessions()).find((item) => item.id === sessionId)
    if (!session) return null
    memoryCancelledSessions.add(sessionId)
    return { ...session, status: "cancelled" }
  }

  const sessions = await listSessions()
  const session = sessions.find((item) => item.id === sessionId)
  if (!session) return null

  await pool.query(
    `INSERT INTO class_session_cancellations (id, class_id, date, start_time, end_time)
     VALUES ($1, $2, $3, $4, $5)
     ON CONFLICT (class_id, date, start_time) DO NOTHING`,
    [
      session.id,
      session.classId,
      session.date,
      session.startTime,
      session.endTime,
    ],
  )
  return { ...session, status: "cancelled" }
}
