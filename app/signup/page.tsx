import Link from "next/link";
import { Building2, Heart, ArrowRight } from "lucide-react";

export default function SignupRoleSelectPage() {
  const roles = [
    {
      title: "Hospital",
      description: "Register your facility to request blood, track deliveries in real time, and manage blood bag inventory.",
      icon: Building2,
      href: "/signup/hospital",
      color: "from-red-500 to-rose-600",
    },
    {
      title: "Donor",
      description: "Become a verified lifesaver. Join our community of heroes and respond when patients nearby need blood.",
      icon: Heart,
      href: "/signup/donor",
      color: "from-rose-500 to-pink-600",
    },
  ];

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-2xl">
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900">Join Hemalink</h1>
          <p className="mt-2 text-gray-600">Choose how you would like to participate in the network</p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {roles.map((r) => (
            <Link
              key={r.title}
              href={r.href}
              className="group flex flex-col justify-between rounded-3xl border border-gray-100 bg-white p-8 shadow-sm transition hover:-translate-y-1 hover:border-red-200 hover:shadow-xl"
            >
              <div>
                <div className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${r.color} text-white shadow-md`}>
                  <r.icon size={26} />
                </div>
                <h2 className="text-xl font-bold text-gray-900">{r.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-gray-500">{r.description}</p>
              </div>

              <div className="mt-8 flex items-center gap-2 font-semibold text-red-600">
                <span>Continue as {r.title}</span>
                <ArrowRight size={18} className="transition group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-gray-500">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-red-600 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
