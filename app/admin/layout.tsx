import React from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { AlertTriangle } from "lucide-react";
import AdminSidebar from "@/components/admin/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const isDevBypass = process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true";
  const session = await auth();

  if (
    !isDevBypass &&
    (!session || !session.user || (session.user as any).role !== "ADMIN")
  ) {
    redirect("/login");
  }

  const email = session?.user?.email || "dev-admin@hemalink.org";

  return (
    <div className="min-h-screen bg-gray-50">
      <AdminSidebar email={email} />
      <main className="ml-64 p-8">
        {isDevBypass && (
          <div className="mb-6 flex items-center justify-between rounded-2xl border border-red-300 bg-red-600 px-5 py-3.5 text-white shadow-lg">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-white/20">
                <AlertTriangle className="h-5 w-5 text-white" />
              </div>
              <div>
                <p className="text-sm font-bold uppercase tracking-wider">
                  SECURITY WARNING: DEV AUTH BYPASS ACTIVE
                </p>
                <p className="text-xs text-red-100">
                  <code className="font-mono bg-red-700/60 px-1 py-0.5 rounded">
                    NEXT_PUBLIC_DEV_BYPASS_AUTH="true"
                  </code>{" "}
                  — Any user can access any page without authentication for
                  testing/pitching. This must be set to{" "}
                  <code className="font-mono bg-red-700/60 px-1 py-0.5 rounded">
                    false
                  </code>{" "}
                  before real deployment.
                </p>
              </div>
            </div>
            <span className="shrink-0 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold uppercase tracking-wide">
              Testing Mode
            </span>
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
