import React from "react";
import { getAllApplicants } from "@/lib/admin";
import ApplicantCard from "@/components/admin/ApplicantCard";

export default async function ApprovedPage() {
  const applicants = await getAllApplicants("APPROVED");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Approved</h1>
        <p className="mt-2 text-gray-500">Verified hospitals and donors.</p>
      </div>

      {applicants.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <p className="text-gray-500">Nothing approved yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {applicants.map((a) => (
            <ApplicantCard key={`${a._kind}-${a.id}`} applicant={a} />
          ))}
        </div>
      )}
    </div>
  );
}
