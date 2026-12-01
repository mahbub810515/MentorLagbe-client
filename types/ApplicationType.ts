export type ApplicationStatus = "pending" | "accepted" | "rejected"

export type ApplicationType = {
  _id: string
  tuitionId: string
  tuitionTitle: string
  subject?: string
  classLevel?: string
  bannerImage?: string
  tutorName?: string
  tutorEmail: string
  monthlyFee: number
  appliedAt: string
  status: ApplicationStatus
}
