import { apiRequest } from "./client"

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

export function listStudents(): Promise<Student[]> {
  return apiRequest<Student[]>("/students")
}

export function getStudent(id: string): Promise<Student> {
  return apiRequest<Student>(`/students/${id}`)
}
