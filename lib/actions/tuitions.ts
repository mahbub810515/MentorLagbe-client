"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import clientPromise from "@/lib/mongodb"
import type { NewTuitionInput } from "@/types/TutionType"

const DB_NAME = "mentorlagbe"
const TUITION_COLLECTION = "tuition"

export async function getTutorTuitionCount(tutorEmail: string) {
  if (!tutorEmail) {
    return 0
  }

  const client = await clientPromise
  const collection = client.db(DB_NAME).collection(TUITION_COLLECTION)

  return collection.countDocuments({ tutorEmail })
}

export async function createTuition(
  _data: NewTuitionInput
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(
      `${process.env.BETTER_AUTH_API_BASE_URL}/tutor/tuitions`,
      {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify(_data),
      }
    )
    const result = await res.json()
    if (!res.ok) {
      return {
        success: false,
        message: result.message || "failed to create tuition",
      }
    }
    return {
      success: true,
      message: result.message || "tuition created successfully",
    }
  } catch (error) {
    console.error("the error :", error)
    return {
      success: false,
      message: "something went wrong to create tuition",
    }
  }
}

export async function updateTuitionApprovalStatus(
  id: string,
  status: "approved" | "rejected"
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
      `${process.env.BETTER_AUTH_API_BASE_URL}/tutor/tuitions/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-type": "application/json",
          cookie: requestHeaders.get("cookie") ?? "",
        },
        body: JSON.stringify({ approvalStatus: status }),
      }
    )
    const result = await res.json()

    if (!res.ok) {
      return {
        success: false,
        message: result.message || "Failed to update tuition status",
      }
    }

    return {
      success: true,
      message: result.message || "Tuition status updated",
    }
  } catch (error) {
    console.error("Update tuition status error:", error)
    return {
      success: false,
      message: "Something went wrong while updating the tuition status",
    }
  }
}
