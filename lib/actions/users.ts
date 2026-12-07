"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import type { UserRole } from "@/types/UserType"

export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<{ success: boolean; message?: string }> {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })
  const currentRole = session?.user?.role as string | undefined

  if (!session?.user || currentRole !== "admin") {
    return {
      success: false,
      message: "Admin access required",
    }
  }

  try {
    const res = await fetch(
      `${process.env.BETTER_AUTH_API_BASE_URL}/users/${userId}`,
      {
        method: "PATCH",
        headers: {
          "Content-type": "application/json",
          cookie: requestHeaders.get("cookie") ?? "",
        },
        body: JSON.stringify({ role }),
      }
    )
    const result = await res.json()

    if (!res.ok) {
      return {
        success: false,
        message: result.message || "Failed to update user role",
      }
    }

    return {
      success: true,
      message: result.message || "User role updated",
    }
  } catch (error) {
    console.error("Update user role error:", error)
    return {
      success: false,
      message: "Something went wrong while updating the user role",
    }
  }
}
