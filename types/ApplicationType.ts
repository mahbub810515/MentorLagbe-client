export type ApplicationStatus = "pending" | "accepted" | "rejected"

export type ApplicationType = {
 _id?: string;
  tuitionId: string;
  tuitionTitle: string;
  subject: string;
  monthlyFee: number;
  tutorEmail: string;
  studentName: string;
  studentEmail: string;
  studentPhone?: string;
  preferredSchedule: string;
  studentNote?: string;
  status: "pending" | "accepted" | "rejected";
  appliedAt: string;
}
