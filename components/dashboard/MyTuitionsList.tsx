"use client"

import Image from "next/image"
import Link from "next/link"
import { useState } from "react"
import {
  BookOpen,
  Eye,
  Globe2,
  MapPin,
  Pencil,
  Power,
  Trash2,
} from "lucide-react"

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

export function MyTuitionsList({ tuitions }: { tuitions: TuitionType[] }) {
  const [items, setItems] = useState(tuitions)

  const handleDelete = (id: string) => {
    setItems((current) => current.filter((item) => item._id !== id))
  }

  const handleToggle = (id: string, isActive: boolean) => {
    setItems((current) =>
      current.map((item) => (item._id === id ? { ...item, isActive } : item))
    )
  }

  return (
    <div className="mt-8 overflow-hidden rounded-xl bg-card ring-1 ring-foreground/10">
      <div className="overflow-x-auto">
        <div className="min-w-[880px]">
          <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_110px_140px_130px_112px] items-center gap-4 border-b bg-muted/40 px-5 py-3 text-[11px] font-medium tracking-wide text-muted-foreground uppercase">
            <span>Tuition</span>
            <span>Subject &amp; Level</span>
            <span>Monthly Fee</span>
            <span>Approval Status</span>
            <span>Active Status</span>
            <span>Actions</span>
          </div>

          {items.length === 0 ? (
            <div className="px-6 py-16 text-center">
              <p className="font-medium text-foreground">No tuitions found</p>
              <p className="mt-1 text-sm text-muted-foreground">
                You have not created any tuition posts yet.
              </p>
              <Button
                nativeButton={false}
                variant="outline"
                className="mt-4"
                render={<Link href="/dashboard/tutor/post-tuition" />}
              >
                Post your first tuition
              </Button>
            </div>
          ) : (
            items.map((tuition) => (
              <TuitionRow
                key={tuition._id}
                tuition={tuition}
                onDelete={handleDelete}
                onToggle={handleToggle}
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
  onDelete,
  onToggle,
}: {
  tuition: TuitionType
  onDelete: (id: string) => void
  onToggle: (id: string, isActive: boolean) => void
}) {
  const isOnline = tuition.mode === "Online"
  const approval = approvalMeta[tuition.approvalStatus]

  return (
    <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)_110px_140px_130px_112px] items-center gap-4 border-b border-border/60 px-5 py-3 last:border-b-0 hover:bg-muted/30">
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
          <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
            {isOnline ? (
              <>
                <Globe2 className="size-3.5 shrink-0" />
                Online
              </>
            ) : (
              <>
                <MapPin className="size-3.5 shrink-0" />
                <span className="truncate">{tuition.location}</span>
              </>
            )}
          </p>
        </div>
      </div>

      <div className="min-w-0">
        <span className="inline-flex max-w-full items-center rounded-md border border-teal-200 bg-teal-50 px-2 py-0.5 text-xs font-medium text-teal-700 dark:border-teal-500/30 dark:bg-teal-500/10 dark:text-teal-400">
          <span className="truncate">{tuition.subject}</span>
        </span>
        <p className="mt-1 text-xs text-muted-foreground">
          {tuition.classLevel}
        </p>
      </div>

      <p className="text-sm font-semibold text-foreground">
        ৳{feeFormatter.format(tuition.monthlyFee)}
      </p>

      <span
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium",
          approval.pill
        )}
      >
        <span className={cn("size-1.5 rounded-full", approval.dot)} />
        {approval.label}
      </span>

      <button
        type="button"
        onClick={() => onToggle(tuition._id, !tuition.isActive)}
        aria-pressed={tuition.isActive}
        className={cn(
          "inline-flex w-fit items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
          tuition.isActive
            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400"
            : "border-border bg-muted text-muted-foreground hover:bg-muted/70"
        )}
      >
        <Power className="size-3.5" />
        {tuition.isActive ? "Active" : "Closed"}
      </button>

      <div className="flex items-center gap-1">
        <Button
          nativeButton={false}
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          title="View tuition"
          render={<Link href={`/tuitions/${tuition._id}`} />}
        >
          <Eye />
        </Button>

        <Button
          nativeButton={false}
          variant="ghost"
          size="icon-sm"
          className="text-muted-foreground"
          title="Edit tuition"
          render={
            <Link href={`/dashboard/tutor/my-tuitions/${tuition._id}/edit`} />
          }
        >
          <Pencil />
        </Button>

        <AlertDialog>
          <AlertDialogTrigger
            className={cn(
              buttonVariants({ variant: "ghost", size: "icon-sm" }),
              "text-muted-foreground hover:text-destructive"
            )}
            title="Delete tuition"
          >
            <Trash2 />
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogMedia className="bg-destructive/10 text-destructive">
                <Trash2 />
              </AlertDialogMedia>
              <AlertDialogTitle>Delete this tuition?</AlertDialogTitle>
              <AlertDialogDescription>
                This permanently removes &ldquo;{tuition.title}&rdquo;. This
                action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogCancel
                variant="destructive"
                onClick={() => onDelete(tuition._id)}
              >
                Delete
              </AlertDialogCancel>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  )
}
