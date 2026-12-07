"use server"

import { headers } from "next/headers"

import { auth } from "@/lib/auth"
import clientPromise from "@/lib/mongodb"
import type {
  ApplicationStatus,
  ApplicationType,
} from "@/types/ApplicationType"

const DB_NAME = "mentorlagbe"
const APPLICATION_COLLECTION = "application"

export async function getStudentApplicationCount(studentEmail: string) {
  if (!studentEmail) {
    return 0
  }

  const client = await clientPromise
  const collection = client.db(DB_NAME).collection(APPLICATION_COLLECTION)

  return collection.countDocuments({ studentEmail })
}

export async function createApplication(
  _data: ApplicationType
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(
      `${process.env.BETTER_AUTH_API_BASE_URL}/student/application`,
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
        message: result.message || "failed to Submit Application",
      }
    }
    return {
      success: true,
      message: result.message || "Application submited successfully",
    }
  } catch (error) {
    console.error("the error :", error)
    return {
      success: false,
      message: "something went wrong to create Application",
    }
  }
}

export async function updateApplicationStatus(
  id: string,
  status: ApplicationStatus
): Promise<{ success: boolean; message?: string }> {
  try {
    const res = await fetch(
      `${process.env.BETTER_AUTH_API_BASE_URL}/tutor/applications/${id}`,
      {
        method: "PATCH",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({ status }),
      }
    )
    const result = await res.json()

    if (!res.ok) {
      return {
        success: false,
        message: result.message || "Failed to update application status",
      }
    }

    return {
      success: true,
      message: result.message || "Application status updated",
    }
  } catch (error) {
    console.error("the error :", error)
    return {
      success: false,
      message: "Something went wrong while updating the application",
    }
  }
}

export async function cancelApplication(
  id: string
): Promise<{ success: boolean; message?: string }> {
  const requestHeaders = await headers()
  const session = await auth.api.getSession({ headers: requestHeaders })

  if (!session?.user) {
    return {
      success: false,
      message: "Sign in required",
    }
  }

  try {
    const res = await fetch(
      `${process.env.BETTER_AUTH_API_BASE_URL}/student/application/${id}`,
      {
        method: "DELETE",
        headers: {
          cookie: requestHeaders.get("cookie") ?? "",
        },
      }
    )
    const result = await res.json()

    if (!res.ok) {
      return {
        success: false,
        message: result.message || "Failed to cancel application",
      }
    }

    return {
      success: true,
      message: result.message || "Application cancelled",
    }
  } catch (error) {
    console.error("Cancel application error:", error)
    return {
      success: false,
      message: "Something went wrong while cancelling the application",
    }
  }
}
