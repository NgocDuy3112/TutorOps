import { apiRequest } from "./client"

export type Tutor = {
  id: string
  firstName: string
  lastName: string
  email: string
  subjects: string[]
  createdAt: string
  updatedAt: string
}

export function listTutors(): Promise<Tutor[]> {
  return apiRequest<Tutor[]>("/tutors")
}

export function getTutor(id: string): Promise<Tutor> {
  return apiRequest<Tutor>(`/tutors/${id}`)
}
