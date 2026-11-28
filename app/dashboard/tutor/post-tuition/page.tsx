import type { Metadata } from "next"
import { headers } from "next/headers"
import { redirect } from "next/navigation"

import { PostTuitionForm } from "@/components/dashboard/PostTuitionForm"
import { getTutorTuitionCount } from "@/lib/actions/tuitions"
import { auth } from "@/lib/auth"

export const metadata: Metadata = {
  title: "Post a Tuition | MentorLagbe",
  description:
    "Create a new tuition post. New posts are reviewed by an admin before going live.",
}

export default async function PostTuitionPage() {
  const session = await auth.api.getSession({ headers: await headers() })

  if (!session?.user) {
    redirect("/sign-in")
  }

  if (session.user.role !== "tutor") {
    redirect(`/dashboard/${session.user.role}`)
  }

  const postCount = await getTutorTuitionCount(session.user.email)

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
          Post a Tuition
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Share your tuition details with students. Every post is reviewed by an
          admin before it appears on the browse page.
        </p>
      </div>

      <div className="mt-6">
        <PostTuitionForm
          tutorName={session.user.name}
          tutorEmail={session.user.email}
          plan={session.user.plan}
          postCount={postCount}
        />
      </div>
    </div>
  )
}
