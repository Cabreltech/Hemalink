import React from "react";
import SignupLayout from "@/components/SignupLayout";
import { Clock } from "lucide-react";

export default function PendingVerificationPage() {
  return (
    <SignupLayout
      title="Email verified 🎉"
      subtitle="Your email is confirmed. Our team is now reviewing your documents."
    >
      <div className="flex flex-col items-center py-6 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
          <Clock size={28} />
        </div>
        <p className="text-gray-600">
          Verification usually takes up to 48 hours. We'll email you as soon as
          you're approved.
        </p>
        <p className="mt-4 text-sm text-gray-400">
          Thank you for joining Hemalink. You're already a hero.
        </p>
      </div>
    </SignupLayout>
  );
}
