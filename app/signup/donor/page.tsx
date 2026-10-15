"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import SignupLayout from "@/components/SignupLayout";
import DocumentUploader, { UploadedDoc } from "@/components/DocumentUploader";
import LocationPicker from "@/components/LocationPicker";
import { bloodTypes } from "@/lib/validators";

const bloodTypeLabels: Record<string, string> = {
  A_POSITIVE: "A+",
  A_NEGATIVE: "A−",
  B_POSITIVE: "B+",
  B_NEGATIVE: "B−",
  AB_POSITIVE: "AB+",
  AB_NEGATIVE: "AB−",
  O_POSITIVE: "O+",
  O_NEGATIVE: "O−",
};

export default function DonorSignupPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [documents, setDocuments] = useState<UploadedDoc[]>([]);
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const payload = {
      role: "DONOR",
      email: formData.get("email"),
      password: formData.get("password"),
      fullName: formData.get("fullName"),
      bloodType: formData.get("bloodType"),
      dateOfBirth: formData.get("dateOfBirth"),
      address: formData.get("address"),
      city: formData.get("city"),
      phone: formData.get("phone"),
      location: location, // { latitude, longitude } | null
      documents,
    };

    try {
      const res = await fetch("/api/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Signup failed");
        setLoading(false);
        return;
      }

      router.push("/verify-email?sent=1");
    } catch (err: any) {
      setError(err?.message || "An unexpected error occurred");
      setLoading(false);
    }
  }

  return (
    <SignupLayout
      title="Become a donor"
      subtitle="Join a community of heroes. When someone nearby needs you, we'll let you know."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field name="fullName" label="Full name" required />
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">
            Blood type
          </label>
          <select
            name="bloodType"
            required
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
          >
            <option value="">Select your blood type</option>
            {bloodTypes.map((bt) => (
              <option key={bt} value={bt}>
                {bloodTypeLabels[bt]}
              </option>
            ))}
          </select>
        </div>
        <Field name="dateOfBirth" label="Date of birth" type="date" required />
        <Field name="email" label="Email" type="email" required />
        <Field name="password" label="Password" type="password" required />
        <Field name="phone" label="Phone number" type="tel" required />
        <Field name="address" label="Address" required />
        <Field name="city" label="City" required />

        <LocationPicker
          label="Your location (used for matching)"
          onConfirm={(latitude, longitude) => setLocation({ latitude, longitude })}
        />

        <DocumentUploader
          label="Upload your ID"
          documentType="donor_id"
          documents={documents}
          onChange={setDocuments}
        />

        {error && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-3 font-semibold text-white shadow-md transition hover:brightness-110 disabled:opacity-50"
        >
          {loading ? "Creating account..." : "Become a Donor"}
        </button>
      </form>
    </SignupLayout>
  );
}

function Field({
  name,
  label,
  type = "text",
  required,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
      </label>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm outline-none transition focus:border-red-400 focus:ring-2 focus:ring-red-100"
      />
    </div>
  );
}
