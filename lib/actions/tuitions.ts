"use server"

import clientPromise from "@/lib/mongodb"
import type { NewTuitionInput } from "@/types/TutionType"
import { error } from "console"
import { Cagliostro } from "next/font/google"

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

export async function createTuition(_data: NewTuitionInput): Promise<{ success: boolean; message?: string }> {

 try{
   const res = await fetch(`${process.env.BETTER_AUTH_API_BASE_URL}/tutor/tuitions`, {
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
      message: result.message || "failed to create tuition",
    }
  }
  return {
    success: true,
    message: result.message || "tuition created successfully",
  }
 }catch(error){
  console.error("the error :",error);
  return {
      success: false,
      message:"something went wrong to create tuition",
    }
 }
  
}
