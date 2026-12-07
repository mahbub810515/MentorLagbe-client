import type { Metadata } from "next"
import { headers } from "next/headers"
import { BookOpen, CheckCircle2, Clock, Crown } from "lucide-react"

import { DashboardStatCard } from "@/components/dashboard/DashboardStatCard"
import { getMyApplicationByEmail } from "@/lib/api/tuitions"
import { auth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Student Overview | MentorLagbe",
  description: "An overview of your tuition applications and current plan.",
}

export default async function StudentDashboardPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  const applications = await getMyApplicationByEmail(session?.user?.email ?? "")

  const totalApplied = applications.length
  const accepted = applications.filter(
    (application) => application.status === "accepted"
  ).length
  const pending = applications.filter(
    (application) => application.status === "pending"
  ).length
  const plan = session?.user?.plan === "pro" ? "Pro" : "Free"

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Overview
        </h1>
        <p className="text-muted-foreground">
          Track your tuition applications and plan at a glance.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Total Applied Tuitions"
          value={totalApplied}
          hint="Applications you have submitted"
          icon={BookOpen}
          accent="teal"
        />
        <DashboardStatCard
          title="Accepted Applications"
          value={accepted}
          hint="Applications approved by tutors"
          icon={CheckCircle2}
          accent="emerald"
        />
        <DashboardStatCard
          title="Pending Applications"
          value={pending}
          hint="Waiting for a tutor's response"
          icon={Clock}
          accent="amber"
        />
        <DashboardStatCard
          title="Current Plan"
          value={plan}
          hint={
            plan === "Pro" ? "Unlimited applications" : "Limited applications"
          }
          icon={Crown}
          accent="violet"
        />
      </div>
    </div>
  )
}
