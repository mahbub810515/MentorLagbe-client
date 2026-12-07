import type { Metadata } from "next"
import { ClipboardList, DollarSign, GraduationCap, Users } from "lucide-react"

import { DashboardStatCard } from "@/components/dashboard/DashboardStatCard"
import { getTuitionData } from "@/lib/api/tuitions"
import { getUsersData } from "@/lib/api/users"

export const metadata: Metadata = {
  title: "Admin Overview | MentorLagbe",
  description: "Platform statistics and activity at a glance.",
}

export default async function AdminOverviewPage() {
  const [users, tuitions] = await Promise.all([
    getUsersData(),
    getTuitionData(),
  ])

  const totalUsers = users.length
  const totalTutors = users.filter((user) => user.role === "tutor").length
  const pendingTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "pending"
  ).length
  const approvedTuitions = tuitions.filter(
    (tuition) => tuition.approvalStatus === "approved"
  ).length
  const totalRevenue = 0

  const revenueFormatter = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  })

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Overview
        </h1>
        <p className="text-muted-foreground">
          Platform statistics at a glance.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardStatCard
          title="Total Users"
          value={totalUsers}
          hint="All registered accounts"
          icon={Users}
          accent="teal"
        />
        <DashboardStatCard
          title="Total Tutors"
          value={totalTutors}
          hint="Accounts with the tutor role"
          icon={GraduationCap}
          accent="emerald"
        />
        <DashboardStatCard
          title="Pending vs. Approved Tuitions"
          value={`${pendingTuitions} / ${approvedTuitions}`}
          hint="Pending / Approved"
          icon={ClipboardList}
          accent="amber"
        />
        <DashboardStatCard
          title="Total Stripe Revenue"
          value={revenueFormatter.format(totalRevenue)}
          hint="No completed payments yet"
          icon={DollarSign}
          accent="violet"
        />
      </div>
    </div>
  )
}
