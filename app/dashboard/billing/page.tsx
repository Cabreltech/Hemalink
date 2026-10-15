import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getEffectiveSession } from "@/lib/auth-helpers";
import BillingClient from "@/components/dashboard/BillingClient";

export default async function BillingPage() {
  const session = await getEffectiveSession();
  if (!session) redirect("/login");

  let hospital: any = null;
  try {
    hospital = await prisma.hospital.findUnique({
      where: { userId: session.userId },
      include: {
        subscription: true,
        transactions: { orderBy: { createdAt: "desc" }, take: 30 },
      },
    });
  } catch (err) {}

  if (!hospital && (process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true")) {
    hospital = {
      id: "demo-hospital-id",
      name: "Hôpital Central de Yaoundé (Demo)",
      subscription: {
        id: "demo-sub-1",
        status: "TRIAL",
        monthlyFeeFcfa: 40000,
        trialEndsAt: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000),
      },
      transactions: [
        {
          id: "demo-txn-1",
          reference: "TXN-261015-8M4K9Q",
          type: "RIDE_CHARGE",
          amountFcfa: 4500,
          method: "MTN_MOMO",
          status: "SUCCESS",
          createdAt: new Date(),
        },
        {
          id: "demo-txn-2",
          reference: "TXN-261012-P9L2A1",
          type: "RIDE_CHARGE",
          amountFcfa: 3800,
          method: "ORANGE_MONEY",
          status: "SUCCESS",
          createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
      ],
    };
  }

  if (!hospital) redirect("/dashboard");

  return (
    <BillingClient
      hospital={{
        id: hospital.id,
        name: hospital.name,
      }}
      subscription={hospital.subscription}
      transactions={(hospital.transactions || []).map((t: any) => ({
        id: t.id,
        reference: t.reference,
        type: t.type,
        amountFcfa: t.amountFcfa,
        method: t.method,
        status: t.status,
        createdAt: t.createdAt instanceof Date ? t.createdAt.toISOString() : String(t.createdAt),
      }))}
    />
  );
}
