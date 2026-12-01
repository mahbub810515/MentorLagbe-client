import type { Metadata } from "next"
import { BookOpen, CheckCircle2, Crown, Users } from "lucide-react"

import { DashboardStatCard } from "@/components/dashboard/DashboardStatCard"

export const metadata: Metadata = {
  title: "Tutor Overview | MentorLagbe",
  description:
    "An overview of your tuition posts, applicants, and current plan.",
}

const stats = {
  totalTuitions: 8,
  activeApproved: 5,
  totalApplicants: 24,
  currentPlan: "Pro" as "Free" | "Pro",
}

export default function TutorDashboardPage() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Overview
        </h1>
        <p className="text-muted-foreground">
          Track your tuition posts, applicants, and plan at a glance.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Total Tuitions Posted"
          value={stats.totalTuitions}
          hint="All tuition posts you have created"
          icon={BookOpen}
          accent="teal"
        />
        <DashboardStatCard
          title="Active / Approved Tuitions"
          value={stats.activeApproved}
          hint="Currently visible on the browse page"
          icon={CheckCircle2}
          accent="emerald"
        />
        <DashboardStatCard
          title="Total Applicants Received"
          value={stats.totalApplicants}
          hint="Applications submitted to your posts"
          icon={Users}
          accent="sky"
        />
        <DashboardStatCard
          title="Current Plan"
          value={stats.currentPlan}
          hint={
            stats.currentPlan === "Pro"
              ? "Unlimited tuition posts"
              : "Limited tuition posts"
          }
          icon={Crown}
          accent="amber"
        />
      </div>
    </div>
  )
}
