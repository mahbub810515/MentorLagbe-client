import type { Metadata } from "next"
import Link from "next/link"
import { Search } from "lucide-react"

import { StudentApplicationsList } from "@/components/dashboard/StudentApplicationsList"
import { Button } from "@/components/ui/button"
import type { ApplicationType } from "@/types/ApplicationType"

export const metadata: Metadata = {
  title: "My Applications | MentorLagbe",
  description: "Track the tuitions you have applied for.",
}

const applicationSeed: ApplicationType[] = [
  {
    _id: "app-1",
    tuitionId: "seed-1",
    tuitionTitle: "Full-Stack JavaScript & MERN Stack Intensive",
    subject: "Web Development",
    classLevel: "Class Professional",
    tutorName: "Ayesha Rahman",
    tutorEmail: "ayesha.rahman@example.com",
    monthlyFee: 7500,
    appliedAt: "2026-02-24T00:00:00.000Z",
    status: "pending",
  },
  {
    _id: "app-2",
    tuitionId: "seed-2",
    tuitionTitle: "Organic Chemistry: Mechanism Drills & Synthesis",
    subject: "Organic Chemistry",
    classLevel: "Class HSC",
    tutorName: "Dr. Tanvir Hasan",
    tutorEmail: "tanvir.hasan@example.com",
    monthlyFee: 3800,
    appliedAt: "2026-02-20T00:00:00.000Z",
    status: "accepted",
  },
  {
    _id: "app-3",
    tuitionId: "seed-3",
    tuitionTitle: "University Advanced Calculus, Differential Equations",
    subject: "Advanced Mathematics",
    classLevel: "Class University",
    tutorName: "Nusrat Jahan",
    tutorEmail: "nusrat.jahan@example.com",
    monthlyFee: 5500,
    appliedAt: "2026-02-18T00:00:00.000Z",
    status: "pending",
  },
  {
    _id: "app-4",
    tuitionId: "seed-4",
    tuitionTitle: "O-Level English Literature & Essay Composition",
    subject: "English Literature",
    classLevel: "Class O-Level",
    tutorName: "Sarah Ahmed",
    tutorEmail: "sarah.ahmed@example.com",
    monthlyFee: 2800,
    appliedAt: "2026-02-15T00:00:00.000Z",
    status: "rejected",
  },
  {
    _id: "app-5",
    tuitionId: "seed-5",
    tuitionTitle: "High School Biology & Medical Admission Foundation",
    subject: "Biology",
    classLevel: "Class HSC",
    tutorName: "Dr. Farhan Kabir",
    tutorEmail: "farhan.kabir@example.com",
    monthlyFee: 3200,
    appliedAt: "2026-02-11T00:00:00.000Z",
    status: "accepted",
  },
  {
    _id: "app-6",
    tuitionId: "seed-6",
    tuitionTitle: "IELTS Academic & General Training: Band 7.5+",
    subject: "IELTS Preparation",
    classLevel: "Class Professional",
    tutorName: "Mariam Chowdhury",
    tutorEmail: "mariam.chowdhury@example.com",
    monthlyFee: 5000,
    appliedAt: "2026-02-08T00:00:00.000Z",
    status: "pending",
  },
]

export default function StudentMyApplicationPge() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            My Applications
          </h1>
          <p className="text-muted-foreground">
            Track the tuitions you have applied for and cancel pending
            applications.
          </p>
        </div>

        <Button
          nativeButton={false}
          size="lg"
          className="bg-teal-700 text-white hover:bg-teal-800"
          render={<Link href="/tuitions" />}
        >
          <Search />
          Browse Tuitions
        </Button>
      </div>

      <StudentApplicationsList applications={applicationSeed} />
    </div>
  )
}
