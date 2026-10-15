import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendApprovalEmail, sendRejectionEmail } from "@/lib/email";
import { addDays } from "date-fns";

export async function POST(req: Request) {
  const session = await auth();
  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { kind, id, action, reason } = await req.json();

  if (!["HOSPITAL", "DONOR"].includes(kind)) {
    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  }
  if (!["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  }

  const status = action === "approve" ? "APPROVED" : "REJECTED";

  // Update the correct model
  let email = "";
  let rejectionNote: string | null = null;

  if (action === "reject" && (!reason || reason.trim().length < 3)) {
    return NextResponse.json(
      { error: "Please provide a reason for rejection." },
      { status: 400 }
    );
  }
  rejectionNote = action === "reject" ? reason.trim() : null;

  try {
    if (kind === "HOSPITAL") {
      const updated = await prisma.hospital.update({
        where: { id },
        data: { status, rejectionNote },
        include: { user: true },
      });
      email = updated.user.email;

      if (action === "approve") {
        await prisma.subscription.upsert({
          where: { hospitalId: updated.id },
          update: { status: "TRIAL", trialEndsAt: addDays(new Date(), 30) },
          create: {
            hospitalId: updated.id,
            status: "TRIAL",
            trialEndsAt: addDays(new Date(), 30),
            monthlyFeeFcfa: 40000,
          },
        });
      }
    } else if (kind === "DONOR") {
      const updated = await prisma.donor.update({
        where: { id },
        data: { status, rejectionNote },
        include: { user: true },
      });
      email = updated.user.email;
    }
  } catch (e) {
    console.error("Verification update failed:", e);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }

  // Send email (non-blocking — don't fail the request if email fails)
  try {
    if (action === "approve") {
      await sendApprovalEmail(email, kind.toLowerCase());
    } else {
      await sendRejectionEmail(email, kind.toLowerCase(), rejectionNote!);
    }
  } catch (e) {
    console.error("Email send failed:", e);
  }

  return NextResponse.json({ success: true, status });
}
