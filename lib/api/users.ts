import type { UserType } from "@/types/UserType"

const BASE_URL = process.env.BETTER_AUTH_API_BASE_URL

export const getUsersData = async (): Promise<UserType[]> => {
  const res = await fetch(`${BASE_URL}/users`, { cache: "no-store" })

  if (!res.ok) return []

  const users = await res.json()

  return Array.isArray(users) ? users : []
}
