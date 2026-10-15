"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CreditCard, Loader2, CheckCircle2, AlertCircle } from "lucide-react";
import { formatFcfa } from "@/lib/pricing";

interface Props {
  hospital: { id: string; name: string };
  subscription: any;
  transactions: Array<{
    id: string;
    reference: string;
    type: string;
    amountFcfa: number;
    method: string;
    status: string;
    createdAt: string;
  }>;
}

export default function BillingClient({ hospital, subscription, transactions }: Props) {
  const router = useRouter();
  const [paying, setPaying] = useState(false);
  const [method, setMethod] = useState<"MTN_MOMO" | "ORANGE_MONEY">("MTN_MOMO");
  const [phone, setPhone] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  async function paySubscription() {
    setPaying(true);
    setMessage(null);

    const res = await fetch("/api/payments/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ method, phoneNumber: phone }),
    });

    const data = await res.json();
    if (!res.ok) {
      setMessage({ ok: false, text: data.error || "Payment failed" });
      setPaying(false);
      return;
    }

    setMessage({ ok: true, text: data.message });
    setPaying(false);
    router.refresh();
  }

  const statusBadge = (status: string) => {
    if (status === "ACTIVE") return "bg-green-100 text-green-700";
    if (status === "TRIAL") return "bg-amber-100 text-amber-700";
    if (status === "PAST_DUE") return "bg-red-100 text-red-700";
    return "bg-gray-100 text-gray-600";
  };

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Billing</h1>
      <p className="mb-8 text-gray-500">{hospital.name} · Subscription & transactions</p>

      {/* Subscription card */}
      <div className="mb-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-gray-900">Subscription</h2>
          {subscription && (
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${statusBadge(subscription.status)}`}>
              {subscription.status}
            </span>
          )}
        </div>

        {!subscription ? (
          <p className="text-sm text-gray-500">
            Your subscription will activate after account verification.
          </p>
        ) : (
          <>
            <dl className="mb-5 grid gap-4 md:grid-cols-2">
              <div>
                <dt className="text-xs uppercase text-gray-400">Monthly fee</dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {formatFcfa(subscription.monthlyFeeFcfa)}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase text-gray-400">
                  {subscription.status === "TRIAL" ? "Trial ends" : "Next billing"}
                </dt>
                <dd className="text-lg font-semibold text-gray-900">
                  {new Date(
                    subscription.status === "TRIAL"
                      ? subscription.trialEndsAt
                      : subscription.nextBillingAt || subscription.currentPeriodEnd
                  ).toLocaleDateString()}
                </dd>
              </div>
            </dl>

            {subscription.status !== "ACTIVE" && (
              <div className="rounded-2xl border border-gray-100 bg-gray-50 p-5">
                <p className="mb-4 text-sm text-gray-600">
                  Pay your subscription via mobile money.
                </p>

                <div className="mb-3 flex gap-2">
                  {(["MTN_MOMO", "ORANGE_MONEY"] as const).map((m) => (
                    <button
                      key={m}
                      onClick={() => setMethod(m)}
                      className={`flex-1 rounded-xl border py-3 text-sm font-medium transition ${
                        method === m
                          ? "border-red-500 bg-red-50 text-red-700"
                          : "border-gray-200 bg-white text-gray-700"
                      }`}
                    >
                      {m === "MTN_MOMO" ? "MTN Mobile Money" : "Orange Money"}
                    </button>
                  ))}
                </div>

                <input
                  type="tel"
                  placeholder="Phone number (e.g. 6XX XXX XXX)"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mb-3 w-full rounded-xl border border-gray-200 px-4 py-3 text-sm"
                />

                <button
                  onClick={paySubscription}
                  disabled={paying || !phone.trim()}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-500 to-rose-600 py-3 font-semibold text-white shadow-md disabled:opacity-50"
                >
                  {paying ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                  {paying ? "Processing..." : `Pay ${formatFcfa(subscription.monthlyFeeFcfa)}`}
                </button>

                {message && (
                  <div className={`mt-4 flex items-center gap-2 rounded-xl px-4 py-3 text-sm ${
                    message.ok ? "bg-green-50 text-green-800" : "bg-red-50 text-red-800"
                  }`}>
                    {message.ok ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
                    {message.text}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {/* Transactions */}
      <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">
          Transaction history ({transactions.length})
        </h2>

        {transactions.length === 0 ? (
          <p className="text-sm text-gray-500">No transactions yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {transactions.map((t) => (
              <li key={t.id} className="flex items-center justify-between py-3 text-sm">
                <div>
                  <div className="font-mono text-xs text-gray-500">{t.reference}</div>
                  <div className="mt-0.5 text-gray-800">
                    {t.type.replace(/_/g, " ")} · {t.method.replace(/_/g, " ")}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-semibold text-gray-900">{formatFcfa(t.amountFcfa)}</div>
                  <div className={`text-xs ${
                    t.status === "SUCCESS" ? "text-green-600" :
                    t.status === "PENDING" ? "text-amber-600" :
                    "text-red-600"
                  }`}>
                    {t.status}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
