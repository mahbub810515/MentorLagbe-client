import type { Metadata } from "next"
import { headers } from "next/headers"

import { AdminUsersList } from "@/components/dashboard/AdminUsersList"
import { getUsersData } from "@/lib/api/users"
import { auth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "User Management | MentorLagbe",
  description: "View registered users and manage their platform roles.",
}

export default async function AdminUsersPage() {
  const session = await auth.api.getSession({ headers: await headers() })
  const users = await getUsersData()

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          User Management
        </h1>
        <p className="text-muted-foreground">
          {users.length} registered user{users.length === 1 ? "" : "s"} · change
          roles as needed.
        </p>
      </div>

      <AdminUsersList users={users} currentUserId={session?.user?.id} />
    </div>
  )
}
