import { prisma } from "@/lib/prisma";
import { Users, Mail, Phone, ShieldCheck, UserPlus } from "lucide-react";
import Link from "next/link";

export default async function AdminStaffPage() {
  let staffMembers: any[] = [];
  try {
    staffMembers = await prisma.staff.findMany({
      include: { user: true },
      orderBy: { fullName: "asc" },
    });
  } catch (err) {
    staffMembers = [
      {
        id: "demo-staff-1",
        fullName: "Dr. Paul Ebanda",
        role: "OPERATIONS_MANAGER",
        phone: "+237 671 234 567",
        user: { email: "dr.ebanda@hemalink.cm" },
        createdAt: new Date("2026-01-10"),
      },
      {
        id: "demo-staff-2",
        fullName: "Aline Manga",
        role: "DISPATCH_SUPERVISOR",
        phone: "+237 694 555 123",
        user: { email: "aline.manga@hemalink.cm" },
        createdAt: new Date("2026-02-15"),
      },
      {
        id: "demo-staff-3",
        fullName: "Samuel Tchounkeu",
        role: "LAB_COORDINATOR",
        phone: "+237 675 889 001",
        user: { email: "s.tchounkeu@hemalink.cm" },
        createdAt: new Date("2026-03-01"),
      },
    ];
  }

  const roleLabels: Record<string, string> = {
    ADMIN: "Administrator",
    OPERATIONS_MANAGER: "Operations Manager",
    DISPATCH_SUPERVISOR: "Dispatch Supervisor",
    LAB_COORDINATOR: "Lab Coordinator",
    SUPPORT: "Support Specialist",
  };

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff & Operations</h1>
          <p className="mt-2 text-gray-500">
            Internal operations team, dispatch coordinators, and platform administrators.
          </p>
        </div>
        <button
          className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:brightness-105"
        >
          <UserPlus size={16} />
          Invite Staff Member
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {staffMembers.map((staff) => (
          <div
            key={staff.id}
            className="flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-6 shadow-sm"
          >
            <div>
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                  <ShieldCheck size={22} />
                </div>
                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {roleLabels[staff.role] || staff.role}
                </span>
              </div>
              <h2 className="text-lg font-bold text-gray-900">{staff.fullName}</h2>
              <div className="mt-4 space-y-2 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Mail size={15} className="text-gray-400" />
                  <span className="truncate">{staff.user?.email || "—"}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={15} className="text-gray-400" />
                  <span>{staff.phone || "—"}</span>
                </div>
              </div>
            </div>
            <div className="mt-6 border-t border-gray-50 pt-4 text-xs text-gray-400">
              Active since {new Date(staff.createdAt).toLocaleDateString()}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
