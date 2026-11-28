"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  useState,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react"
import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  MapPin,
  Wallet,
} from "lucide-react"

import { BannerImageField } from "@/components/dashboard/BannerImageField"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldContent,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { Spinner } from "@/components/ui/spinner"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { createTuition } from "@/lib/actions/tuitions"
import { uploadToImgBB } from "@/lib/imgbb"
import { cn } from "@/lib/utils"
import type { NewTuitionInput } from "@/types/TutionType"

const FREE_PLAN_LIMIT = 2
const MAX_IMAGE_SIZE = 5 * 1024 * 1024

type Plan = "free" | "pro"
type Mode = "Online" | "Offline"

type FormValues = {
  title: string
  subject: string
  classLevel: string
  mode: Mode | ""
  location: string
  monthlyFee: string
  daysPerWeek: string
  description: string
  banner: File | null
}

type FormErrors = Partial<Record<keyof FormValues, string>>

type PostTuitionFormProps = {
  tutorName: string
  tutorEmail: string
  plan: Plan
  postCount: number
}

const initialValues: FormValues = {
  title: "",
  subject: "",
  classLevel: "",
  mode: "",
  location: "",
  monthlyFee: "",
  daysPerWeek: "",
  description: "",
  banner: null,
}

const validate = (values: FormValues): FormErrors => {
  const errors: FormErrors = {}
  const title = values.title.trim()
  const description = values.description.trim()
  const fee = Number(values.monthlyFee)
  const days = Number(values.daysPerWeek)

  if (title.length < 5) {
    errors.title = "Title must be at least 5 characters"
  } else if (title.length > 100) {
    errors.title = "Title must be 100 characters or fewer"
  }

  if (values.subject.trim().length < 2) {
    errors.subject = "Enter the subject you want to teach"
  }

  if (!values.classLevel) {
    errors.classLevel = "Select a class level"
  }

  if (!values.mode) {
    errors.mode = "Select a mode"
  }

  if (values.location.trim().length < 2) {
    errors.location = "Enter a location"
  }

  if (!values.monthlyFee.trim() || !Number.isFinite(fee) || fee <= 0) {
    errors.monthlyFee = "Enter a valid monthly fee"
  }

  if (!Number.isInteger(days) || days < 1 || days > 7) {
    errors.daysPerWeek = "Enter between 1 and 7 days"
  }

  if (description.length < 20) {
    errors.description = "Description must be at least 20 characters"
  } else if (description.length > 2000) {
    errors.description = "Description must be 2000 characters or fewer"
  }

  if (!values.banner) {
    errors.banner = "Upload a banner image"
  } else if (!values.banner.type.startsWith("image/")) {
    errors.banner = "Please select an image file"
  } else if (values.banner.size > MAX_IMAGE_SIZE) {
    errors.banner = "Image must be 5 MB or smaller"
  }

  return errors
}

type TextFieldProps = {
  id: string
  label: string
  error?: string
  icon?: ReactNode
} & Omit<ComponentProps<"input">, "id">

function TextField({
  id,
  label,
  error,
  icon,
  className,
  ...inputProps
}: TextFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <FieldContent>
        <div className="relative">
          {icon && (
            <span className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground">
              {icon}
            </span>
          )}

          <Input
            id={id}
            className={cn("h-9", icon && "pl-8", className)}
            aria-invalid={error ? true : undefined}
            {...inputProps}
          />
        </div>

        <FieldError>{error}</FieldError>
      </FieldContent>
    </Field>
  )
}

type SelectFieldProps = {
  id: string
  label: string
  error?: string
  children: ReactNode
} & Omit<ComponentProps<"select">, "id" | "size">

function SelectField({
  id,
  label,
  error,
  children,
  className,
  ...selectProps
}: SelectFieldProps) {
  return (
    <Field>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <FieldContent>
        <NativeSelect
          id={id}
          className={cn("w-full [&>select]:h-9", className)}
          aria-invalid={error ? true : undefined}
          {...selectProps}
        >
          {children}
        </NativeSelect>

        <FieldError>{error}</FieldError>
      </FieldContent>
    </Field>
  )
}

export function PostTuitionForm({
  tutorName,
  tutorEmail,
  plan,
  postCount,
}: PostTuitionFormProps) {
  const router = useRouter()
  const [values, setValues] = useState<FormValues>(initialValues)
  const [errors, setErrors] = useState<FormErrors>({})
  const [submitError, setSubmitError] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [bannerKey, setBannerKey] = useState(0)

  const isFreePlan = plan === "free"
  const limitReached = isFreePlan && postCount >= FREE_PLAN_LIMIT

  const updateField = <K extends keyof FormValues>(
    key: K,
    value: FormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [key]: value }))
    setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitError("")

    const nextErrors = validate(values)
    setErrors(nextErrors)

    if (Object.keys(nextErrors).length > 0) {
      return
    }

    if (limitReached) {
      setSubmitError(
        "You have reached the free plan limit of 2 tuition posts. Upgrade to Pro to post more."
      )
      return
    }

    setIsSubmitting(true)

    try {
      const bannerImage = await uploadToImgBB(values.banner as File)

      const payload: NewTuitionInput = {
        title: values.title.trim(),
        subject: values.subject.trim(),
        classLevel: values.classLevel,
        mode: values.mode as Mode,
        location: values.location.trim(),
        monthlyFee: Number(values.monthlyFee),
        daysPerWeek: Number(values.daysPerWeek),
        description: values.description.trim(),
        bannerImage,
        tutorName,
        tutorEmail,
        approvalStatus: "pending",
        isActive: true,
      }

      console.log(payload)
      const result = await createTuition(payload)
      if (!result.success) {
        setSubmitError(result.message ?? "Unable to post your tuition.")
        return
      }

      toast.add({
        title: "Tuition submitted",
        description:
          "Your tuition is pending admin approval and will be visible once approved.",
        type: "success",
      })

      setValues(initialValues)
      setErrors({})
      setBannerKey((key) => key + 1)
      router.refresh()
    } catch (error) {
      console.error("Post tuition error:", error)

      setSubmitError(
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again."
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card className="rounded-2xl">
      <CardHeader>
        <CardTitle>Tuition details</CardTitle>
        <CardDescription>
          Fill in the information below. Your post will be reviewed by an admin
          before it goes live.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form
          onSubmit={handleSubmit}
          noValidate
          className="flex flex-col gap-5"
        >
          <FieldGroup className="gap-5">
            <BannerImageField
              key={bannerKey}
              error={errors.banner}
              onChange={(file) => updateField("banner", file)}
            />

            <TextField
              id="title"
              label="Title"
              name="title"
              type="text"
              placeholder="e.g. Experienced Math Tutor for Class 9-10"
              icon={<GraduationCap className="size-4" />}
              error={errors.title}
              value={values.title}
              onChange={(event) => updateField("title", event.target.value)}
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <TextField
                id="subject"
                label="Subject"
                name="subject"
                type="text"
                placeholder="e.g. Mathematics"
                icon={<BookOpen className="size-4" />}
                error={errors.subject}
                value={values.subject}
                onChange={(event) => updateField("subject", event.target.value)}
              />

              <TextField
                id="classLevel"
                label="Class level"
                name="classLevel"
                type="text"
                placeholder="e.g. Class 9-10, HSC"
                icon={<GraduationCap className="size-4" />}
                error={errors.classLevel}
                value={values.classLevel}
                onChange={(event) =>
                  updateField("classLevel", event.target.value)
                }
              />

              <SelectField
                id="mode"
                label="Mode"
                name="mode"
                error={errors.mode}
                value={values.mode}
                onChange={(event) =>
                  updateField("mode", event.target.value as Mode | "")
                }
              >
                <NativeSelectOption value="">Select a mode</NativeSelectOption>
                <NativeSelectOption value="Online">Online</NativeSelectOption>
                <NativeSelectOption value="Offline">Offline</NativeSelectOption>
              </SelectField>

              <TextField
                id="location"
                label="Location"
                name="location"
                type="text"
                placeholder="e.g. Dhanmondi, Dhaka"
                icon={<MapPin className="size-4" />}
                error={errors.location}
                value={values.location}
                onChange={(event) =>
                  updateField("location", event.target.value)
                }
              />

              <TextField
                id="monthlyFee"
                label="Monthly fee (BDT)"
                name="monthlyFee"
                type="number"
                min={1}
                step={1}
                inputMode="numeric"
                placeholder="e.g. 5000"
                icon={<Wallet className="size-4" />}
                error={errors.monthlyFee}
                value={values.monthlyFee}
                onChange={(event) =>
                  updateField("monthlyFee", event.target.value)
                }
              />

              <TextField
                id="daysPerWeek"
                label="Days per week"
                name="daysPerWeek"
                type="number"
                min={1}
                max={7}
                step={1}
                inputMode="numeric"
                placeholder="e.g. 3"
                icon={<CalendarDays className="size-4" />}
                error={errors.daysPerWeek}
                value={values.daysPerWeek}
                onChange={(event) =>
                  updateField("daysPerWeek", event.target.value)
                }
              />
            </div>

            <Field>
              <FieldLabel htmlFor="description">Description</FieldLabel>
              <FieldContent>
                <Textarea
                  id="description"
                  name="description"
                  rows={6}
                  placeholder="Describe the tuition, your experience, schedule, and any requirements."
                  aria-invalid={errors.description ? true : undefined}
                  value={values.description}
                  onChange={(event) =>
                    updateField("description", event.target.value)
                  }
                />
                <FieldError>{errors.description}</FieldError>
              </FieldContent>
            </Field>
          </FieldGroup>

          <div
            className={cn(
              "rounded-xl border p-3 text-sm",
              limitReached
                ? "border-destructive/30 bg-destructive/5 text-destructive"
                : "border-border bg-muted/30 text-muted-foreground"
            )}
          >
            {isFreePlan ? (
              <p>
                Free plan:{" "}
                <span className="font-medium text-foreground">
                  {postCount}/{FREE_PLAN_LIMIT}
                </span>{" "}
                tuition posts used.{" "}
                {limitReached ? (
                  <>
                    You have reached the limit.{" "}
                    <Link
                      href="/pricing"
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      Upgrade to Pro
                    </Link>{" "}
                    to post more.
                  </>
                ) : (
                  <>
                    Upgrade to{" "}
                    <Link
                      href="/pricing"
                      className="font-medium text-foreground underline underline-offset-4"
                    >
                      Pro
                    </Link>{" "}
                    for unlimited posts.
                  </>
                )}
              </p>
            ) : (
              <p>Pro plan: unlimited tuition posts.</p>
            )}
          </div>

          {submitError && (
            <p role="alert" className="text-sm font-normal text-destructive">
              {submitError}
            </p>
          )}

          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={isSubmitting || limitReached}
          >
            {isSubmitting && <Spinner />}
            {isSubmitting ? "Posting tuition..." : "Post tuition"}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}
