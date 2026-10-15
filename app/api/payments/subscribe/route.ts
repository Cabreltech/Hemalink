import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { generateTransactionRef, generateInvoiceRef } from "@/lib/references";
import { simulatePayment } from "@/lib/paymentProviders/simulate";
import { addDays } from "date-fns";

export async function POST(req: Request) {
  const session = await requireRole(["HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { method, phoneNumber } = await req.json();

  let hospital: any = null;
  try {
    hospital = await prisma.hospital.findUnique({
      where: { userId: session.userId },
      include: { subscription: true },
    });
  } catch (err) {}

  if (!hospital && (process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true")) {
    hospital = {
      id: "demo-hospital-id",
      userId: session.userId,
      name: "General Hospital Douala (Demo)",
      subscription: {
        id: "demo-sub-id",
        hospitalId: "demo-hospital-id",
        status: "TRIAL",
        monthlyFeeFcfa: 40000,
        trialEndsAt: addDays(new Date(), 30),
      },
    };
  }

  if (!hospital) return NextResponse.json({ error: "Hospital not found" }, { status: 404 });

  let subscription = hospital.subscription;
  if (!subscription) {
    try {
      subscription = await prisma.subscription.create({
        data: {
          hospitalId: hospital.id,
          status: "TRIAL",
          trialEndsAt: addDays(new Date(), 30),
          monthlyFeeFcfa: 40000,
        },
      });
    } catch (err) {
      subscription = {
        id: "demo-sub-id",
        hospitalId: hospital.id,
        status: "TRIAL",
        trialEndsAt: addDays(new Date(), 30),
        monthlyFeeFcfa: 40000,
      };
    }
  }

  const ref = generateTransactionRef();

  let txn: any = null;
  try {
    txn = await prisma.transaction.create({
      data: {
        reference: ref,
        type: "SUBSCRIPTION",
        amountFcfa: subscription.monthlyFeeFcfa,
        method,
        status: "PENDING",
        hospitalId: hospital.id,
        phoneNumber,
      },
    });
  } catch (err) {
    txn = { id: `demo-txn-sub-${Date.now()}` };
  }

  const result = await simulatePayment(method, subscription.monthlyFeeFcfa, phoneNumber);

  if (!result.success) {
    try {
      if (txn?.id) {
        await prisma.transaction.update({
          where: { id: txn.id },
          data: { status: "FAILED", notes: result.message },
        });
      }
    } catch (err) {}
    return NextResponse.json({ error: result.message }, { status: 402 });
  }

  // Mark paid + extend subscription
  const periodStart = new Date();
  const periodEnd = addDays(periodStart, 30);

  try {
    if (txn?.id && subscription?.id) {
      await prisma.$transaction([
        prisma.transaction.update({
          where: { id: txn.id },
          data: { status: "SUCCESS", externalRef: result.reference, settledAt: new Date() },
        }),
        prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            status: "ACTIVE",
            currentPeriodEnd: periodEnd,
            nextBillingAt: periodEnd,
          },
        }),
        prisma.subscriptionInvoice.create({
          data: {
            subscriptionId: subscription.id,
            reference: generateInvoiceRef(),
            amountFcfa: subscription.monthlyFeeFcfa,
            periodStart,
            periodEnd,
            paidAt: new Date(),
            transactionId: txn.id,
          },
        }),
      ]);
    }
  } catch (err) {}

  return NextResponse.json({ success: true, message: result.message });
}
