"use server"

import clientPromise from "@/lib/mongodb"
import { ApplicationType } from "@/types/ApplicationType"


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

export async function createApplication(_data: ApplicationType): Promise<{ success: boolean; message?: string }> {

 try{
   const res = await fetch(`${process.env.BETTER_AUTH_API_BASE_URL}/student/application`, {
    method: "POST",
    headers: {
      "Content-type": "application/json"
    },
    body: JSON.stringify(_data),
  })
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
 }catch(error){
  console.error("the error :",error);
  return {
      success: false,
      message:"something went wrong to create Application",
    }
 }
  
}
