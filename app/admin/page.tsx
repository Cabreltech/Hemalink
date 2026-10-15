import React from "react";
import Link from "next/link";
import { Building2, Heart, ArrowRight, ShieldCheck } from "lucide-react";
import { getPendingCounts } from "@/lib/admin";

export default async function AdminOverviewPage() {
  const counts = await getPendingCounts();

  const cards = [
    {
      label: "Hospitals",
      count: counts.hospitals,
      href: "/admin/pending?kind=HOSPITAL",
      icon: Building2,
      color: "from-red-500 to-rose-600",
    },
    {
      label: "Donors",
      count: counts.donors,
      href: "/admin/pending?kind=DONOR",
      icon: Heart,
      color: "from-rose-500 to-pink-600",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-10">
        <h1 className="text-3xl font-bold text-gray-900">Welcome back, Admin</h1>
        <p className="mt-2 text-gray-500">
          Review and verify applications from hospitals and donors.
        </p>
      </div>

      {counts.total === 0 ? (
        <div className="rounded-3xl border border-gray-100 bg-white p-16 text-center shadow-sm">
          <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-green-50 text-green-600">
            <ShieldCheck size={28} />
          </div>
          <h2 className="text-xl font-semibold text-gray-900">All caught up!</h2>
          <p className="mt-2 text-gray-500">
            There are no pending applications right now.
          </p>
        </div>
      ) : (
        <>
          <div className="mb-6 rounded-2xl border border-amber-100 bg-amber-50 px-5 py-4 text-sm text-amber-800">
            <strong>{counts.total}</strong> application{counts.total !== 1 && "s"}{" "}
            awaiting your review.
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {cards.map((card) => (
              <Link
                key={card.label}
                href={card.href}
                className="group rounded-3xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div
                  className={`mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.color} text-white shadow-md`}
                >
                  <card.icon size={22} />
                </div>
                <div className="text-3xl font-bold text-gray-900">{card.count}</div>
                <div className="mt-1 flex items-center justify-between">
                  <span className="text-sm text-gray-500">Pending {card.label}</span>
                  <ArrowRight
                    size={16}
                    className="text-gray-300 transition group-hover:translate-x-1 group-hover:text-red-500"
                  />
                </div>
              </Link>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
