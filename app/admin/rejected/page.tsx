import React from "react";
import { getAllApplicants } from "@/lib/admin";
import ApplicantCard from "@/components/admin/ApplicantCard";

export default async function RejectedPage() {
  const applicants = await getAllApplicants("REJECTED");

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Rejected</h1>
        <p className="mt-2 text-gray-500">Applications that didn't pass verification.</p>
      </div>

      {applicants.length === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <p className="text-gray-500">No rejected applications.</p>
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
