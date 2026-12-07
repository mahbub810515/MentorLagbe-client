import type { Metadata } from "next"
import { headers } from "next/headers"

import { TutorApplicantsList } from "@/components/dashboard/TutorApplicantsList"
import { getTutorApplicationsByEmail } from "@/lib/api/tuitions"
import { auth } from "@/lib/auth"
import type { ApplicationType } from "@/types/ApplicationType"

export const metadata: Metadata = {
  title: "Manage Applicants | MentorLagbe",
  description: "Review students who applied to your tuition posts.",
}

export default async function TutorApplicantsPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  const applications: ApplicationType[] = await getTutorApplicationsByEmail(
    session?.user?.email ?? ""
  )

  const pendingCount = applications.filter(
    (application) => application.status === "pending"
  ).length

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Manage Applicants
        </h1>
        <p className="text-muted-foreground">
          {applications.length} application
          {applications.length === 1 ? "" : "s"} received
          {pendingCount > 0
            ? ` · ${pendingCount} pending review`
            : " · all caught up"}
        </p>
      </div>

      <TutorApplicantsList applications={applications} />
    </div>
  )
}
