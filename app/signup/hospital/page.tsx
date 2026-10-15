"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import SignupLayout from "@/components/SignupLayout";
import DocumentUploader, { UploadedDoc } from "@/components/DocumentUploader";
import LocationPicker from "@/components/LocationPicker";

export default function HospitalSignupPage() {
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
      role: "HOSPITAL",
      email: formData.get("email"),
      password: formData.get("password"),
      name: formData.get("name"),
      address: formData.get("address"),
      city: formData.get("city"),
      phone: formData.get("phone"),
      licenseNumber: formData.get("licenseNumber"),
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
      title="Register your hospital"
      subtitle="Join Hemalink to request blood, track deliveries, and connect with verified donors."
    >
      <form onSubmit={handleSubmit} className="space-y-5">
        <Field name="name" label="Hospital name" required />
        <Field name="licenseNumber" label="Medical license number" required />
        <Field name="email" label="Official email" type="email" required />
        <Field name="password" label="Password" type="password" required />
        <Field name="phone" label="Phone number" type="tel" required />
        <Field name="address" label="Address" required />
        <Field name="city" label="City" required />

        <LocationPicker
          label="Your location (used for matching)"
          onConfirm={(latitude, longitude) => setLocation({ latitude, longitude })}
        />

        <DocumentUploader
          label="Upload hospital documents (ID, license, facility proof)"
          documentType="hospital_document"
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
          {loading ? "Creating account..." : "Create Hospital Account"}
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
