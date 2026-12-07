"use client"

import { useState } from "react"
import { Check, Inbox, Loader2, Phone, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { updateApplicationStatus } from "@/lib/actions/application"
import { cn } from "@/lib/utils"
import type {
  ApplicationStatus,
  ApplicationType,
} from "@/types/ApplicationType"

const statusMeta: Record<
  ApplicationStatus,
  { label: string; pill: string; dot: string }
> = {
  pending: {
    label: "Pending",
    pill: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  accepted: {
    label: "Accepted",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    pill: "border-destructive/20 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
}

const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const rowGrid =
  "grid grid-cols-[minmax(0,1.5fr)_minmax(0,0.8fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_minmax(0,1.6fr)_112px_96px] items-center gap-4 px-5 py-3"

type UpdatingState = {
  id: string
  status: "accepted" | "rejected"
} | null

export function TutorApplicantsList({
  applications,
}: {
  applications: ApplicationType[]
}) {
  const [items, setItems] = useState(
    Array.isArray(applications) ? applications : []
  )
  const [updating, setUpdating] = useState<UpdatingState>(null)

  const handleStatusChange = async (
    application: ApplicationType,
    status: "accepted" | "rejected"
  ) => {
    const id = application._id

    if (!id || updating || application.status === status) return

    const previousItems = items
    setUpdating({ id, status })
    setItems((current) =>
      current.map((item) => (item._id === id ? { ...item, status } : item))
    )

    try {
      const result = await updateApplicationStatus(id, status)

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
        title:
          status === "accepted"
            ? "Application accepted"
            : "Application rejected",
        description: `${application.studentName || "The student"}'s application for "${application.tuitionTitle}" has been ${status}.`,
        type: status === "accepted" ? "success" : "info",
      })
    } catch (error) {
      console.error("Update application status error:", error)
      setItems(previousItems)
      toast.add({
        title: "Update failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      })
    } finally {
      setUpdating(null)
    }
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="overflow-x-auto">
        <div className="min-w-[1080px]">
          <div
            className={cn(
              rowGrid,
              "border-b bg-muted/40 py-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
            )}
          >
            <span>Student</span>
            <span>Phone</span>
            <span>Tuition</span>
            <span>Preferred Schedule</span>
            <span>Note</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
                <Inbox className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-4 font-medium text-foreground">
                No applicants yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Students who apply to your tuition posts will appear here.
              </p>
            </div>
          ) : (
            items.map((application) => (
              <ApplicantRow
                key={application._id}
                application={application}
                updatingStatus={
                  updating && updating.id === application._id
                    ? updating.status
                    : null
                }
                onStatusChange={handleStatusChange}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function ApplicantRow({
  application,
  updatingStatus,
  onStatusChange,
}: {
  application: ApplicationType
  updatingStatus: "accepted" | "rejected" | null
  onStatusChange: (
    application: ApplicationType,
    status: "accepted" | "rejected"
  ) => void
}) {
  const status = statusMeta[application.status] ?? statusMeta.pending
  const isUpdating = updatingStatus !== null
  const studentName = application.studentName?.trim() || "Unnamed student"
  const studentEmail = application.studentEmail?.trim() || "No email provided"
  const studentInitials =
    studentName !== "Unnamed student"
      ? studentName
          .split(" ")
          .filter(Boolean)
          .map((part) => part[0])
          .slice(0, 2)
          .join("")
          .toUpperCase()
      : studentEmail.charAt(0).toUpperCase()
  const appliedAt = new Date(application.appliedAt)
  const appliedDate = Number.isNaN(appliedAt.getTime())
    ? "Unknown date"
    : dateFormatter.format(appliedAt)

  return (
    <div
      className={cn(
        rowGrid,
        "border-b border-border/60 last:border-b-0 hover:bg-muted/30"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-teal-100 to-teal-50 text-sm font-semibold text-teal-700 ring-1 ring-teal-200 dark:from-teal-500/20 dark:to-teal-500/5 dark:text-teal-400 dark:ring-teal-500/30">
          {studentInitials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {studentName}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {studentEmail}
          </p>
        </div>
      </div>

      <div className="min-w-0">
        {application.studentPhone ? (
          <p className="flex items-center gap-1.5 text-sm text-foreground">
            <Phone className="size-3.5 shrink-0 text-muted-foreground" />
            <span className="truncate">{application.studentPhone}</span>
          </p>
        ) : (
          <p className="text-sm text-muted-foreground">Not provided</p>
        )}
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-semibold text-foreground">
          {application.tuitionTitle}
        </p>
        <p className="mt-0.5 text-xs text-muted-foreground">
          Applied {appliedDate}
        </p>
      </div>

      <p className="truncate text-sm text-foreground">
        {application.preferredSchedule || "Not specified"}
      </p>

      <p
        className="line-clamp-2 text-sm text-muted-foreground"
        title={application.studentNote || undefined}
      >
        {application.studentNote || "No note provided"}
      </p>

      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
          status.pill
        )}
      >
        <span className={cn("size-1.5 rounded-full", status.dot)} />
        {status.label}
      </span>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="Accept application"
          aria-label={`Accept ${studentName}'s application`}
          disabled={isUpdating || application.status === "accepted"}
          onClick={() => onStatusChange(application, "accepted")}
          className={cn(
            "text-muted-foreground hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-500/10",
            application.status === "accepted" &&
              "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10"
          )}
        >
          {updatingStatus === "accepted" ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Check />
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="Reject application"
          aria-label={`Reject ${studentName}'s application`}
          disabled={isUpdating || application.status === "rejected"}
          onClick={() => onStatusChange(application, "rejected")}
          className={cn(
            "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
            application.status === "rejected" &&
              "bg-destructive/10 text-destructive"
          )}
        >
          {updatingStatus === "rejected" ? (
            <Loader2 className="animate-spin" />
          ) : (
            <X />
          )}
        </Button>
      </div>
    </div>
  )
}
