import type { Metadata } from "next"
import Link from "next/link"
import { PlusCircle } from "lucide-react"

import { MyTuitionsList } from "@/components/dashboard/MyTuitionsList"
import { Button } from "@/components/ui/button"
import type { TuitionType } from "@/types/TutionType"
import { getMyTuitionByEmail } from "@/lib/api/tuitions"
import { headers } from "next/headers"
import { auth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "My Tuitions | MentorLagbe",
  description: "Manage the tuitions you have created.",
}



export default async function MyTuitionsPage() {
  const session=await auth.api.getSession({
    headers:await headers()
  });
  const myTuition:TuitionType[] = await getMyTuitionByEmail(session?.user?.email as string);
 

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Tuitions
          </h1>
          <p className="text-muted-foreground">
            Manage your created tuition listings, toggle availability, or make
            updates.
          </p>
        </div>

        <Button
          nativeButton={false}
          size="lg"
          className="bg-teal-700 text-white hover:bg-teal-800"
          render={<Link href="/dashboard/tutor/post-tuition" />}
        >
          <PlusCircle />
          Post New Tuition
        </Button>
      </div>

      <MyTuitionsList tuitions={myTuition} />
    </div>
  )
}
