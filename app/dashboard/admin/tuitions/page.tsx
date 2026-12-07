import type { Metadata } from "next"

import { AdminTuitionsList } from "@/components/dashboard/AdminTuitionsList"
import { getTuitionData } from "@/lib/api/tuitions"

export const metadata: Metadata = {
  title: "Tuition Approval | MentorLagbe",
  description:
    "Review and approve or reject tuition posts submitted by tutors.",
}

export default async function AdminTuitionsPage() {
  const tuitions = await getTuitionData()
  const pendingCount = tuitions.filter(
    (tuition) => tuition.approvalStatus === "pending"
  ).length

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Tuition Approval
        </h1>
        <p className="text-muted-foreground">
          {tuitions.length} tuition post{tuitions.length === 1 ? "" : "s"} ·
          {pendingCount > 0
            ? ` ${pendingCount} pending review`
            : " all caught up"}
        </p>
      </div>

      <AdminTuitionsList tuitions={tuitions} />
    </div>
  )
}
