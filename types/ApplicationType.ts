export type ApplicationStatus = "pending" | "accepted" | "rejected"

export type ApplicationType = {
  _id?: string
  tuitionId: string
  tuitionTitle: string
  subject: string
  classLevel?: string
  bannerImage?: string
  monthlyFee: number
  tutorName?: string
  tutorEmail: string
  studentName: string
  studentEmail: string
  studentPhone?: string
  preferredSchedule: string
  studentNote?: string
  status: ApplicationStatus
  appliedAt: string
}
