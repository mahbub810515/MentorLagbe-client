"use client"

import Image from "next/image"
import { useState } from "react"
import { BookOpen, Check, Loader2, MapPin, X } from "lucide-react"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"
import { updateTuitionApprovalStatus } from "@/lib/actions/tuitions"
import { cn } from "@/lib/utils"
import type { TuitionType } from "@/types/TutionType"

const approvalMeta: Record<
  TuitionType["approvalStatus"],
  { label: string; pill: string; dot: string }
> = {
  pending: {
    label: "Pending",
    pill: "border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-400",
    dot: "bg-amber-500",
  },
  approved: {
    label: "Approved",
    pill: "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400",
    dot: "bg-emerald-500",
  },
  rejected: {
    label: "Rejected",
    pill: "border-destructive/20 bg-destructive/10 text-destructive",
    dot: "bg-destructive",
  },
}

const feeFormatter = new Intl.NumberFormat("en-US")
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

const rowGrid =
  "grid grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)_110px_120px_120px_96px] items-center gap-4 px-5 py-3"

type UpdatingState = {
  id: string
  status: "approved" | "rejected"
} | null

export function AdminTuitionsList({ tuitions }: { tuitions: TuitionType[] }) {
  const [items, setItems] = useState(Array.isArray(tuitions) ? tuitions : [])
  const [updating, setUpdating] = useState<UpdatingState>(null)

  const handleStatusChange = async (
    tuition: TuitionType,
    status: "approved" | "rejected"
  ) => {
    const id = tuition._id

    if (!id || updating || tuition.approvalStatus === status) return

    const previousItems = items
    setUpdating({ id, status })
    setItems((current) =>
      current.map((item) =>
        item._id === id ? { ...item, approvalStatus: status } : item
      )
    )

    try {
      const result = await updateTuitionApprovalStatus(id, status)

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
        title: status === "approved" ? "Tuition approved" : "Tuition rejected",
        description: `"${tuition.title}" has been ${status}.`,
        type: status === "approved" ? "success" : "info",
      })
    } catch (error) {
      console.error("Update tuition status error:", error)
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
        <div className="min-w-[980px]">
          <div
            className={cn(
              rowGrid,
              "border-b bg-muted/40 py-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase"
            )}
          >
            <span>Tuition</span>
            <span>Tutor</span>
            <span>Monthly Fee</span>
            <span>Submitted</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted">
                <BookOpen className="size-5 text-muted-foreground" />
              </div>
              <p className="mt-4 font-medium text-foreground">
                No tuition posts yet
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tuitions submitted by tutors will appear here for approval.
              </p>
            </div>
          ) : (
            items.map((tuition) => (
              <TuitionRow
                key={tuition._id}
                tuition={tuition}
                updatingStatus={
                  updating && updating.id === tuition._id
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

function TuitionRow({
  tuition,
  updatingStatus,
  onStatusChange,
}: {
  tuition: TuitionType
  updatingStatus: "approved" | "rejected" | null
  onStatusChange: (
    tuition: TuitionType,
    status: "approved" | "rejected"
  ) => void
}) {
  const approval = approvalMeta[tuition.approvalStatus] ?? approvalMeta.pending
  const isUpdating = updatingStatus !== null
  const tutorName =
    tuition.tutorName?.trim() || tuition.tutorEmail.split("@")[0]
  const submittedAt = tuition.createdAt ? new Date(tuition.createdAt) : null
  const submitted =
    submittedAt && !Number.isNaN(submittedAt.getTime())
      ? dateFormatter.format(submittedAt)
      : "—"

  return (
    <div
      className={cn(
        rowGrid,
        "border-b border-border/60 last:border-b-0 hover:bg-muted/30"
      )}
    >
      <div className="flex min-w-0 items-center gap-3">
        {tuition.bannerImage ? (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
            <Image
              src={tuition.bannerImage}
              alt=""
              fill
              sizes="56px"
              className="object-cover"
            />
          </div>
        ) : (
          <div className="flex size-14 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-muted to-muted/40 ring-1 ring-border">
            <BookOpen className="size-5 text-muted-foreground/70" />
          </div>
        )}

        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-foreground">
            {tuition.title}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {[tuition.subject, tuition.classLevel].filter(Boolean).join(" · ")}
          </p>
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            <MapPin className="size-3.5 shrink-0" />
            <span className="truncate">{tuition.location}</span>
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {tutorName}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {tuition.tutorEmail}
        </p>
      </div>

      <p className="text-sm font-semibold text-foreground">
        ৳{feeFormatter.format(tuition.monthlyFee)}
      </p>

      <p className="text-sm text-muted-foreground">{submitted}</p>

      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
          approval.pill
        )}
      >
        <span className={cn("size-1.5 rounded-full", approval.dot)} />
        {approval.label}
      </span>

      <div className="flex items-center gap-1">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="Approve tuition"
          aria-label={`Approve ${tuition.title}`}
          disabled={isUpdating || tuition.approvalStatus === "approved"}
          onClick={() => onStatusChange(tuition, "approved")}
          className={cn(
            "text-muted-foreground hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-emerald-500/10",
            tuition.approvalStatus === "approved" &&
              "bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10"
          )}
        >
          {updatingStatus === "approved" ? (
            <Loader2 className="animate-spin" />
          ) : (
            <Check />
          )}
        </Button>

        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          title="Reject tuition"
          aria-label={`Reject ${tuition.title}`}
          disabled={isUpdating || tuition.approvalStatus === "rejected"}
          onClick={() => onStatusChange(tuition, "rejected")}
          className={cn(
            "text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
            tuition.approvalStatus === "rejected" &&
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
