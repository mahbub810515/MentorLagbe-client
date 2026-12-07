import type { Metadata } from "next"
import Link from "next/link"
import { headers } from "next/headers"
import { Search } from "lucide-react"

import { StudentApplicationsList } from "@/components/dashboard/StudentApplicationsList"
import { Button } from "@/components/ui/button"
import { getMyApplicationByEmail } from "@/lib/api/tuitions"
import { auth } from "@/lib/auth"
import type { ApplicationType } from "@/types/ApplicationType"

export const metadata: Metadata = {
  title: "My Applications | MentorLagbe",
  description: "Track the tuitions you have applied for.",
}

export default async function StudentMyApplicationsPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  })
  const myApplications: ApplicationType[] = await getMyApplicationByEmail(
    session?.user?.email ?? ""
  )

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Applications
          </h1>
          <p className="text-muted-foreground">
            Track the tuitions you have applied for and cancel pending
            applications.
          </p>
        </div>

        <Button
          nativeButton={false}
          size="lg"
          className="bg-teal-700 text-white hover:bg-teal-800"
          render={<Link href="/tuitions" />}
        >
          <Search />
          Browse Tuitions
        </Button>
      </div>

      <StudentApplicationsList applications={myApplications} />
    </div>
  )
}
