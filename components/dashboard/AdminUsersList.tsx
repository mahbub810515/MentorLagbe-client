"use client"

import { useState } from "react"
import { Loader2, Users } from "lucide-react"

import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { toast } from "@/components/ui/toast"
import { updateUserRole } from "@/lib/actions/users"
import { cn } from "@/lib/utils"
import type { UserRole, UserType } from "@/types/UserType"

const roleOptions: UserRole[] = ["student", "tutor", "admin"]

const roleLabels: Record<UserRole, string> = {
  student: "Student",
  tutor: "Tutor",
  admin: "Admin",
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const rowGrid =
  "grid grid-cols-[minmax(0,1.4fr)_minmax(0,1.6fr)_100px_160px_120px] items-center gap-4 px-5 py-3"

const isUserRole = (value: string): value is UserRole =>
  roleOptions.includes(value as UserRole)

export function AdminUsersList({
  users,
  currentUserId,
}: {
  users: UserType[]
  currentUserId?: string
}) {
  const [items, setItems] = useState(Array.isArray(users) ? users : [])
  const [savingId, setSavingId] = useState<string | null>(null)

  const handleRoleChange = async (user: UserType, role: UserRole) => {
    const id = user._id

    if (!id || savingId || user.role === role) return

    const previousItems = items
    setSavingId(id)
    setItems((current) =>
      current.map((item) => (item._id === id ? { ...item, role } : item))
    )

    try {
      const result = await updateUserRole(id, role)

      if (!result.success) {
        setItems(previousItems)
        toast.add({
          title: "Update failed",
          description: result.message ?? "Please try again.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Role updated",
        description: `${user.name || "The user"} is now ${roleLabels[role].toLowerCase()}.`,
        type: "success",
      })
    } catch (error) {
      console.error("Update user role error:", error)
      setItems(previousItems)
      toast.add({
        title: "Update failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      })
    } finally {
      setSavingId(null)
    }
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="overflow-x-auto">
        <div className="min-w-[860px]">
          <div
            className={cn(
              rowGrid,
              "border-b bg-muted/40 py-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
            )}
          >
            <span>Name</span>
            <span>Email</span>
            <span>Plan</span>
            <span>Role</span>
            <span>Joined</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
                <Users className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-4 font-medium text-foreground">No users found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Registered accounts will appear here.
              </p>
            </div>
          ) : (
            items.map((user) => {
              const name = user.name?.trim() || "Unnamed user"
              const email = user.email?.trim() || "No email provided"
              const role =
                user.role && isUserRole(user.role) ? user.role : "student"
              const isSelf = user._id === currentUserId
              const isSaving = savingId === user._id
              const joinedAt = user.createdAt ? new Date(user.createdAt) : null
              const joined =
                joinedAt && !Number.isNaN(joinedAt.getTime())
                  ? dateFormatter.format(joinedAt)
                  : "—"
              const initials =
                name !== "Unnamed user"
                  ? name
                      .split(" ")
                      .filter(Boolean)
                      .map((part) => part[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()
                  : email.charAt(0).toUpperCase()

              return (
                <div
                  key={user._id}
                  className={cn(
                    rowGrid,
                    "border-b border-border/60 last:border-b-0 hover:bg-muted/30"
                  )}
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-teal-50 text-sm font-semibold text-teal-700 ring-1 ring-teal-200 dark:from-teal-500/20 dark:to-teal-500/5 dark:text-teal-400 dark:ring-teal-500/30">
                      {initials}
                    </div>
                    <div className="flex min-w-0 items-center gap-2">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {name}
                      </p>
                      {isSelf && (
                        <span className="rounded-full bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
                          You
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="truncate text-sm text-muted-foreground">
                    {email}
                  </p>

                  <span
                    className={cn(
                      "inline-flex w-fit items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize",
                      user.plan === "pro"
                        ? "border-violet-200 bg-violet-50 text-violet-700 dark:border-violet-500/30 dark:bg-violet-500/10 dark:text-violet-400"
                        : "border-border bg-muted text-muted-foreground"
                    )}
                  >
                    {user.plan ?? "free"}
                  </span>

                  <div className="flex items-center gap-2">
                    <NativeSelect
                      value={role}
                      disabled={isSaving || isSelf}
                      title={
                        isSelf
                          ? "You cannot change your own role"
                          : `Change ${name}'s role`
                      }
                      onChange={(event) => {
                        const nextRole = event.target.value
                        if (isUserRole(nextRole)) {
                          void handleRoleChange(user, nextRole)
                        }
                      }}
                      className="w-full"
                    >
                      {roleOptions.map((option) => (
                        <NativeSelectOption key={option} value={option}>
                          {roleLabels[option]}
                        </NativeSelectOption>
                      ))}
                    </NativeSelect>
                    {isSaving && (
                      <Loader2 className="size-3.5 shrink-0 animate-spin text-muted-foreground" />
                    )}
                  </div>

                  <p className="text-sm text-muted-foreground">{joined}</p>
                </div>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}
