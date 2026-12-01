import { ApplicationType } from "@/types/ApplicationType"
import type { TuitionType } from "@/types/TutionType"

const BASE_URL = process.env.BETTER_AUTH_API_BASE_URL

export const getTuitionData = async () => {
  const res = await fetch(`${BASE_URL}/tutor/tuitions`)
  const tuitions: TuitionType[] = await res.json()
  return tuitions
}

export const getTuitionById = async (
  id: string
): Promise<TuitionType | null> => {
  const res = await fetch(`${BASE_URL}/tutor/tuitions/${id}`)
  if (!res.ok) return null

  const result = await res.json()
  return result?.data ?? result
}
export const getMyTuitionByEmail = async (
  email: string
): Promise<TuitionType[]> => {
  const res = await fetch(
    `${BASE_URL}/tutor/tuitions?email=${encodeURIComponent(email)}`
  )
  const result: TuitionType[] = await res.json()
  return result
}
export const getMyApplicationByEmail = async (
  email: string
): Promise<ApplicationType[]> => {
  if (!email) return []

  const res = await fetch(`${BASE_URL}/student/application?email=${encodeURIComponent(email)}`)
  if (!res.ok) return []

  const result = await res.json()
  const applications = result?.data ?? result?.applications ?? result

  return Array.isArray(applications) ? applications : []
}
