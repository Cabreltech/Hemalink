import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/auth-helpers";
import { generateTransactionRef } from "@/lib/references";
import { simulatePayment } from "@/lib/paymentProviders/simulate";

export async function POST(req: Request) {
  const session = await requireRole(["HOSPITAL", "ADMIN"]);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { requestId, method, phoneNumber } = await req.json();

  let request: any = null;
  try {
    request = await prisma.bloodRequest.findUnique({
      where: { id: requestId },
    });
  } catch (err) {
    // If DB is offline, fall back for demo mode
  }

  if (!request && (process.env.NEXT_PUBLIC_DEMO_MODE === "true" || process.env.NEXT_PUBLIC_DEV_BYPASS_AUTH === "true")) {
    request = {
      id: requestId,
      totalFcfa: 4500,
      hospitalId: "demo-hospital-id",
    };
  }

  if (!request || request.totalFcfa == null) {
    return NextResponse.json({ error: "Request not billable" }, { status: 400 });
  }

  const reference = generateTransactionRef();

  // Create pending transaction in DB if available
  let txn: any = null;
  try {
    txn = await prisma.transaction.create({
      data: {
        reference,
        type: "RIDE_CHARGE",
        amountFcfa: request.totalFcfa,
        method,
        status: "PENDING",
        hospitalId: request.hospitalId,
        requestId: request.id,
        phoneNumber,
      },
    });
  } catch (err) {
    txn = { id: `demo-txn-${Date.now()}` };
  }

  // Attempt payment via simulated provider
  const result = await simulatePayment(method, request.totalFcfa, phoneNumber);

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

  try {
    if (txn?.id) {
      await prisma.transaction.update({
        where: { id: txn.id },
        data: {
          status: "SUCCESS",
          externalRef: result.reference,
          settledAt: new Date(),
        },
      });
    }
  } catch (err) {}

  return NextResponse.json({
    success: true,
    reference,
    message: result.message,
  });
}
