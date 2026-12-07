import { ApplicationType } from "@/types/ApplicationType"
import type { TuitionType } from "@/types/TutionType"

const BASE_URL = process.env.BETTER_AUTH_API_BASE_URL

export const getTuitionData = async (): Promise<TuitionType[]> => {
  const res = await fetch(`${BASE_URL}/tutor/tuitions`)
  const tuitionsData = await res.json()
  return Array.isArray(tuitionsData) ? tuitionsData : []
}

export const getTuitionById = async (
  id: string
): Promise<TuitionType | null> => {
  try {
    const res = await fetch(`${BASE_URL}/tutor/tuitions/${id}`, {
      cache: "no-store",
    })

    if (!res.ok) {
      console.error("API error:", res.status)
      return null
    }

    const result = await res.json()

    console.log("Tuition data:", result.data)

    return result.data ?? null
  } catch (error) {
    console.error("Error fetching tuition:", error)
    return null
  }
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

  const res = await fetch(
    `${BASE_URL}/student/application?email=${encodeURIComponent(email)}`,
    { cache: "no-store" }
  )
  if (!res.ok) return []

  const result = await res.json()
  const applications = result?.data ?? result?.applications ?? result

  return Array.isArray(applications) ? applications : []
}

export const getTutorApplicationsByEmail = async (
  email: string
): Promise<ApplicationType[]> => {
  if (!email) return []

  const res = await fetch(
    `${BASE_URL}/tutor/applications?email=${encodeURIComponent(email)}`,
    { cache: "no-store" }
  )
  if (!res.ok) return []

  const result = await res.json()
  const applications = result?.data ?? result?.applications ?? result

  return Array.isArray(applications) ? applications : []
}
