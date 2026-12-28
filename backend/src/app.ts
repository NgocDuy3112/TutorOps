import Fastify from "fastify"
import type { FastifyInstance } from "fastify"
import {
  createClass,
  getClass,
  getStudent,
  getTutor,
  listClasses,
  listSessions,
  listStudents,
  listTutors,
  cancelSession,
  updateClass,
  type ClassPayload,
  type ScheduleSlot,
} from "./data.ts"

const TIME_PATTERN = /^\d{2}:\d{2}$/

class BadRequestError extends Error {}

function parseSchedules(value: unknown): ScheduleSlot[] {
  if (!Array.isArray(value)) {
    throw new BadRequestError("Lịch học không hợp lệ.")
  }
  return value.map((entry) => {
    if (typeof entry !== "object" || entry == null) {
      throw new BadRequestError("Lịch học không hợp lệ.")
    }
    const slot = entry as Record<string, unknown>
    const weekday = slot.weekday
    const startTime = slot.startTime
    const endTime = slot.endTime
    if (
      typeof weekday !== "number" ||
      !Number.isInteger(weekday) ||
      weekday < 0 ||
      weekday > 6
    ) {
      throw new BadRequestError("Thứ trong tuần không hợp lệ.")
    }
    if (
      typeof startTime !== "string" ||
      typeof endTime !== "string" ||
      !TIME_PATTERN.test(startTime) ||
      !TIME_PATTERN.test(endTime)
    ) {
      throw new BadRequestError("Giờ học không hợp lệ.")
    }
    if (startTime >= endTime) {
      throw new BadRequestError("Giờ kết thúc phải sau giờ bắt đầu.")
    }
    return { weekday, startTime, endTime }
  })
}

function parseClassPayload(
  body: unknown,
  partial: boolean,
): ClassPayload {
  if (typeof body !== "object" || body == null) {
    throw new BadRequestError("Dữ liệu không hợp lệ.")
  }
  const input = body as Record<string, unknown>
  const payload: ClassPayload = {}

  if (input.name !== undefined || !partial) {
    if (typeof input.name !== "string" || input.name.trim() === "") {
      throw new BadRequestError("Tên lớp là bắt buộc.")
    }
    payload.name = input.name.trim()
  }

  if (input.subject !== undefined) {
    if (input.subject !== null && typeof input.subject !== "string") {
      throw new BadRequestError("Môn học không hợp lệ.")
    }
    const subject = typeof input.subject === "string" ? input.subject.trim() : ""
    payload.subject = subject || null
  }

  if (input.note !== undefined) {
    if (input.note !== null && typeof input.note !== "string") {
      throw new BadRequestError("Ghi chú không hợp lệ.")
    }
    const note = typeof input.note === "string" ? input.note.trim() : ""
    payload.note = note || null
  }

  if (input.defaultPriceVnd !== undefined) {
    const price = input.defaultPriceVnd
    if (
      price !== null &&
      (typeof price !== "number" || !Number.isFinite(price) || price < 0)
    ) {
      throw new BadRequestError("Học phí không hợp lệ.")
    }
    payload.defaultPriceVnd = price === null ? null : Math.round(price)
  }

  if (input.schedules !== undefined) {
    payload.schedules = parseSchedules(input.schedules)
  }

  if (input.studentIds !== undefined) {
    if (
      !Array.isArray(input.studentIds) ||
      input.studentIds.some((id) => typeof id !== "string")
    ) {
      throw new BadRequestError("Danh sách học sinh không hợp lệ.")
    }
    payload.studentIds = input.studentIds
  }

  return payload
}

export function buildApp(): FastifyInstance {
  const app = Fastify({ logger: true })

  app.get("/api/students", async () => listStudents())

  app.get("/api/students/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const student = await getStudent(id)
    if (!student) {
      return reply.code(404).send({ message: "Không tìm thấy học sinh." })
    }
    return student
  })

  app.get("/api/tutors", async () => listTutors())

  app.get("/api/tutors/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const tutor = await getTutor(id)
    if (!tutor) {
      return reply.code(404).send({ message: "Không tìm thấy gia sư." })
    }
    return tutor
  })

  app.get("/api/classes", async () => listClasses())

  app.get("/api/classes/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    const classItem = await getClass(id)
    if (!classItem) {
      return reply.code(404).send({ message: "Không tìm thấy lớp." })
    }
    return classItem
  })

  app.post("/api/classes", async (request, reply) => {
    try {
      const payload = parseClassPayload(request.body, false)
      const created = await createClass(payload)
      return reply.code(201).send(created)
    } catch (error) {
      if (error instanceof BadRequestError) {
        return reply.code(400).send({ message: error.message })
      }
      if (error instanceof Error) {
        return reply.code(400).send({ message: error.message })
      }
      throw error
    }
  })

  app.patch("/api/classes/:id", async (request, reply) => {
    const { id } = request.params as { id: string }
    try {
      const payload = parseClassPayload(request.body, true)
      const updated = await updateClass(id, payload)
      if (!updated) {
        return reply.code(404).send({ message: "Không tìm thấy lớp." })
      }
      return updated
    } catch (error) {
      if (error instanceof BadRequestError) {
        return reply.code(400).send({ message: error.message })
      }
      if (error instanceof Error) {
        return reply.code(400).send({ message: error.message })
      }
      throw error
    }
  })

  app.get("/api/sessions", async (request) => {
    const { classId } = request.query as { classId?: string }
    return listSessions(classId)
  })

  app.post("/api/sessions/:id/cancel", async (request, reply) => {
    const { id } = request.params as { id: string }
    const session = await cancelSession(id)
    if (!session) {
      return reply.code(404).send({ message: "Không tìm thấy buổi học." })
    }
    return session
  })

  return app
}
