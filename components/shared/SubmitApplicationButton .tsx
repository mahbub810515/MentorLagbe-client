
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createApplication } from "@/lib/actions/application";
import type { ApplicationType } from "@/types/ApplicationType";

type Props = {
  tuition: {
    _id: string;
    title: string;
    subject: string;
    monthlyFee: number;
  };
  tutorEmail: string;
  user: {
    name: string;
    email: string;
  } | null;
};

export default function SubmitApplicationButton({
  tuition,
  tutorEmail,
  user,
}: Props) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!user) {
      router.push("/sign-in");
      return;
    }

    const application: ApplicationType = {
      tuitionId: tuition._id,
      tuitionTitle: tuition.title,
      subject: tuition.subject,
      monthlyFee: tuition.monthlyFee,
      tutorEmail,
      studentName: user.name,
      studentEmail: user.email,
      studentPhone: "",
      preferredSchedule: "Evening",
      studentNote: "I want to apply for this tuition.",
      status: "pending",
      appliedAt: new Date().toISOString(),
    };

    try {
      setLoading(true);

      const result = await createApplication(application);

      if (result.success) {
        alert("Application submitted successfully!");
        router.push("/tuitions");
      } else {
        alert(result.message || "Failed to submit application.");
      }
    } catch (error) {
      console.error("Application error:", error);
      alert("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Button
      type="button"
      className="w-full"
      onClick={handleSubmit}
      disabled={loading}
    >
      {loading ? "Submitting..." : "Submit Application"}
    </Button>
  );
}
