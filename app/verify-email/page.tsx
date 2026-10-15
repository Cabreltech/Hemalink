import React from "react";
import SignupLayout from "@/components/SignupLayout";
import { Mail, AlertCircle } from "lucide-react";

interface Props {
  searchParams?: {
    error?: string;
    sent?: string;
  };
}

export default function VerifyEmailPage({ searchParams }: Props) {
  const error = searchParams?.error;

  return (
    <SignupLayout
      title={error ? "Verification issue" : "Check your inbox"}
      subtitle={
        error
          ? "There was a problem verifying your email link."
          : "We've sent you a verification link to complete your registration."
      }
    >
      <div className="flex flex-col items-center py-6 text-center">
        {error ? (
          <>
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-red-600">
              <AlertCircle size={28} />
            </div>
            <p className="font-medium text-red-600">
              {error === "expired"
                ? "This verification link has expired (links are valid for 24 hours)."
                : "This verification link is invalid or has already been used."}
            </p>
            <p className="mt-4 text-sm text-gray-500">
              Please sign up again or contact support if you need assistance.
            </p>
          </>
        ) : (
          <>
            <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <Mail size={28} />
            </div>
            <p className="text-gray-600">
              Click the link in the email we just sent you. It expires in 24 hours.
            </p>
            <p className="mt-4 text-sm text-gray-400">
              Didn't get it? Check your spam folder.
            </p>
          </>
        )}
      </div>
    </SignupLayout>
  );
}
