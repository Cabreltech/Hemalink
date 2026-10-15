"use client";

import { useState } from "react";
import BarcodeScanner from "@/components/inventory/BarcodeScanner";
import { bloodTypes } from "@/lib/validators";
import { bloodTypeLabels } from "@/lib/profile";

const actions = [
  { value: "IN", label: "IN — received into stock", needsType: true },
  { value: "OUT", label: "OUT — used / issued", needsType: false },
  { value: "TRANSFER_OUT", label: "TRANSFER_OUT — sent to another hospital", needsType: false },
] as const;

export default function HospitalScanPage() {
  const [action, setAction] = useState("IN");
  const [bloodType, setBloodType] = useState("O_POSITIVE");

  const activeAction = actions.find((a) => a.value === action)!;

  async function handleScan(barcode: string) {
    const res = await fetch("/api/inventory/scan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        barcode,
        action,
        bloodType: activeAction.needsType ? bloodType : undefined,
      }),
    });
    const data = await res.json();
    return { success: res.ok, message: data.message || data.error || "Unknown result" };
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">Scan blood bag</h1>

      <div className="mb-6 grid gap-4 md:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-gray-700">Action</label>
          <select
            value={action}
            onChange={(e) => setAction(e.target.value)}
            className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
          >
            {actions.map((a) => (
              <option key={a.value} value={a.value}>{a.label}</option>
            ))}
          </select>
        </div>

        {activeAction.needsType && (
          <div>
            <label className="mb-1.5 block text-sm font-medium text-gray-700">Blood type</label>
            <select
              value={bloodType}
              onChange={(e) => setBloodType(e.target.value)}
              className="w-full rounded-xl border border-gray-200 px-4 py-2.5 text-sm"
            >
              {bloodTypes.map((bt) => (
                <option key={bt} value={bt}>{bloodTypeLabels[bt]}</option>
              ))}
            </select>
          </div>
        )}
      </div>

      <BarcodeScanner onScan={handleScan} />
    </div>
  );
}
