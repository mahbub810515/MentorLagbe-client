"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import { BookOpen, Eye, Loader2, Trash2 } from "lucide-react"

import { toast } from "@/components/ui/toast"
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button, buttonVariants } from "@/components/ui/button"
import { cancelApplication } from "@/lib/actions/application"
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

const feeFormatter = new Intl.NumberFormat("en-US")
const dateFormatter = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
})

export function StudentApplicationsList({
  applications,
}: {
  applications: ApplicationType[]
}) {
  const [items, setItems] = useState(
    Array.isArray(applications) ? applications : []
  )
  const [cancellingId, setCancellingId] = useState<string | null>(null)

  const handleCancel = async (id: string) => {
    if (!id || cancellingId) return

    const application = items.find((item) => item._id === id)
    const previousItems = items
    setCancellingId(id)
    setItems((current) => current.filter((item) => item._id !== id))

    try {
      const result = await cancelApplication(id)

      if (!result.success) {
        setItems(previousItems)
        toast.add({
          title: "Cancel failed",
          description: result.message ?? "Please try again.",
          type: "error",
        })
        return
      }

      toast.add({
        title: "Application cancelled",
        description: application?.tuitionTitle
          ? `Your application for "${application.tuitionTitle}" has been cancelled.`
          : "Your application has been cancelled.",
        type: "info",
      })
    } catch (error) {
      console.error("Cancel application error:", error)
      setItems(previousItems)
      toast.add({
        title: "Cancel failed",
        description: "Something went wrong. Please try again.",
        type: "error",
      })
    } finally {
      setCancellingId(null)
    }
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="overflow-x-auto">
        <div className="min-w-[900px]">
          <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)_110px_130px_120px_96px] items-center gap-4 border-b bg-muted/40 px-5 py-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            <span>Tuition</span>
            <span>Tutor</span>
            <span>Monthly Fee</span>
            <span>Applied Date</span>
            <span>Status</span>
            <span>Actions</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-foreground">No applications yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Tuitions you apply for will appear here.
              </p>
              <Button
                nativeButton={false}
                variant="outline"
                className="mt-4"
                render={<Link href="/tuitions" />}
              >
                Browse tuitions
              </Button>
            </div>
          ) : (
            items.map((application) => (
              <ApplicationRow
                key={application._id}
                application={application}
                isCancelling={cancellingId === application._id}
                onCancel={handleCancel}
              />
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function ApplicationRow({
  application,
  isCancelling,
  onCancel,
}: {
  application: ApplicationType
  isCancelling: boolean
  onCancel: (id: string) => void
}) {
  const status = statusMeta[application.status]
  const isPending = application.status === "pending"
  const tutorName =
    application.tutorName?.trim() || application.tutorEmail.split("@")[0]

  return (
    <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)_110px_130px_120px_96px] items-center gap-4 border-b border-border/60 px-5 py-3 last:border-b-0 hover:bg-muted/30">
      <div className="flex min-w-0 items-center gap-3">
        {application.bannerImage ? (
          <div className="relative size-14 shrink-0 overflow-hidden rounded-lg bg-muted">
            <Image
              src={application.bannerImage}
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
            {application.tuitionTitle}
          </p>
          {(application.subject || application.classLevel) && (
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {[application.subject, application.classLevel]
                .filter(Boolean)
                .join(" · ")}
            </p>
          )}
        </div>
      </div>

      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-foreground">
          {tutorName}
        </p>
        <p className="mt-0.5 truncate text-xs text-muted-foreground">
          {application.tutorEmail}
        </p>
      </div>

      <p className="text-sm font-semibold text-foreground">
        ৳{feeFormatter.format(application.monthlyFee)}
      </p>

      <p className="text-sm text-muted-foreground">
        {dateFormatter.format(new Date(application.appliedAt))}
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
          nativeButton={false}
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          title="View tuition"
          render={<Link href={`/tuitions/${application.tuitionId}`} />}
        >
          <Eye />
        </Button>

        {isPending ? (
          <AlertDialog>
            <AlertDialogTrigger
              className={cn(
                buttonVariants({ variant: "ghost", size: "icon-sm" }),
                "text-muted-foreground hover:text-destructive"
              )}
              title="Cancel application"
            >
              {isCancelling ? <Loader2 className="animate-spin" /> : <Trash2 />}
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogMedia className="bg-destructive/10 text-destructive">
                  <Trash2 />
                </AlertDialogMedia>
                <AlertDialogTitle>Cancel this application?</AlertDialogTitle>
                <AlertDialogDescription>
                  Your application for &ldquo;{application.tuitionTitle}&rdquo;
                  will be withdrawn. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Keep application</AlertDialogCancel>
                <AlertDialogCancel
                  variant="destructive"
                  onClick={() => void onCancel(application._id ?? "")}
                >
                  Cancel application
                </AlertDialogCancel>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : (
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-muted-foreground/40"
            disabled
            title="Only pending applications can be cancelled"
          >
            <Trash2 />
          </Button>
        )}
      </div>
    </div>
  )
}
