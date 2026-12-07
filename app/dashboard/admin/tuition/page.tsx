import { redirect } from "next/navigation"

export default function AdminTuitionRedirectPage() {
  redirect("/dashboard/admin/tuitions")
}
