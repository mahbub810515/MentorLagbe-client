import { redirect } from "next/navigation"

export default function StudentApplicationsRedirectPage() {
  redirect("/dashboard/student/my-applications")
}
