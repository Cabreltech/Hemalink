import React from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getApplicant } from "@/lib/admin";
import ReviewActions from "@/components/admin/ReviewActions";
import DocumentList from "@/components/admin/DocumentList";

const kindMap: Record<string, "HOSPITAL" | "DONOR"> = {
  hospital: "HOSPITAL",
  donor: "DONOR",
};

export default async function ReviewPage({
  params,
}: {
  params: Promise<{ kind: string; id: string }> | { kind: string; id: string };
}) {
  const { kind, id } = await Promise.resolve(params);
  const upperKind = kindMap[kind.toLowerCase()];
  if (!upperKind) notFound();

  const applicant = (await getApplicant(upperKind, id)) as any;
  if (!applicant) notFound();

  const displayName = upperKind === "HOSPITAL" ? applicant.name : applicant.fullName;

  const statusBadge =
    applicant.status === "PENDING"
      ? "bg-amber-50 text-amber-700"
      : applicant.status === "APPROVED"
      ? "bg-green-50 text-green-700"
      : "bg-red-50 text-red-700";

  return (
    <div className="mx-auto max-w-4xl">
      <Link
        href="/admin/pending"
        className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 transition hover:text-red-600"
      >
        <ArrowLeft size={16} /> Back to queue
      </Link>

      <div className="mb-8 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-3">
            <h1 className="text-3xl font-bold text-gray-900">{displayName}</h1>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge}`}>
              {applicant.status}
            </span>
          </div>
          <p className="text-gray-500">{applicant.user.email}</p>
        </div>
      </div>

      {/* Profile details */}
      <section className="mb-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Profile details</h2>
        <dl className="grid gap-4 md:grid-cols-2">
          <Detail label="Type" value={upperKind} />
          {upperKind === "HOSPITAL" && (
            <Detail label="License number" value={applicant.licenseNumber} />
          )}
          {upperKind === "DONOR" && (
            <>
              <Detail label="Blood type" value={applicant.bloodType?.replace("_", " ")} />
              <Detail
                label="Date of birth"
                value={new Date(applicant.dateOfBirth).toLocaleDateString()}
              />
            </>
          )}
          <Detail label="Phone" value={applicant.phone} />
          <Detail label="Address" value={applicant.address} />
          <Detail label="City" value={applicant.city} />
          <Detail
            label="Applied on"
            value={new Date(applicant.createdAt).toLocaleString()}
          />
        </dl>
      </section>

      {/* Documents */}
      <section className="mb-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Uploaded documents ({applicant.user.documents.length})
        </h2>
        <DocumentList documents={applicant.user.documents} />
      </section>

      {/* Actions */}
      {applicant.status === "PENDING" && (
        <ReviewActions kind={upperKind} id={applicant.id} />
      )}

      {applicant.status === "REJECTED" && applicant.rejectionNote && (
        <div className="rounded-2xl border border-red-100 bg-red-50 px-5 py-4 text-sm text-red-800">
          <strong>Rejection reason:</strong> {applicant.rejectionNote}
        </div>
      )}
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-1 text-sm font-medium text-gray-800">{value}</dd>
    </div>
  );
}
