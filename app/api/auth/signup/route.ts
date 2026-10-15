import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { sendVerificationEmail } from "@/lib/email";
import {
  hospitalSignupSchema,
  donorSignupSchema,
} from "@/lib/validators";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { role, ...data } = body;

    if (!["HOSPITAL", "DONOR"].includes(role)) {
      return NextResponse.json({ error: "Invalid role" }, { status: 400 });
    }

    // Validate based on role
    const schema =
      role === "HOSPITAL"
        ? hospitalSignupSchema
        : donorSignupSchema;

    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      const firstIssue = parsed.error.issues?.[0] || (parsed.error as any).errors?.[0];
      return NextResponse.json(
        { error: firstIssue?.message || "Validation failed" },
        { status: 400 }
      );
    }

    const { email, password, documents, ...profileData } = body;

    // Check for existing user
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    // Create user + role profile + documents in a transaction
    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          role,
        },
      });

      const latitude = body.location?.latitude ?? null;
      const longitude = body.location?.longitude ?? null;

      if (role === "HOSPITAL") {
        await tx.hospital.create({
          data: {
            userId: newUser.id,
            name: profileData.name,
            address: profileData.address,
            city: profileData.city,
            phone: profileData.phone,
            licenseNumber: profileData.licenseNumber,
            latitude,
            longitude,
          },
        });
      } else if (role === "DONOR") {
        await tx.donor.create({
          data: {
            userId: newUser.id,
            fullName: profileData.fullName,
            bloodType: profileData.bloodType,
            dateOfBirth: new Date(profileData.dateOfBirth),
            address: profileData.address,
            city: profileData.city,
            phone: profileData.phone,
            latitude,
            longitude,
          },
        });
      }

      if (documents && Array.isArray(documents)) {
        await tx.document.createMany({
          data: documents.map((doc: any) => ({
            userId: newUser.id,
            type: doc.type,
            fileUrl: doc.fileUrl,
            fileName: doc.fileName,
          })),
        });
      }

      return newUser;
    });

    // Create verification token
    const token = crypto.randomBytes(32).toString("hex");
    await prisma.verificationToken.create({
      data: {
        identifier: email,
        token,
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24h
      },
    });

    await sendVerificationEmail(email, token);

    return NextResponse.json({ success: true, userId: user.id });
  } catch (error) {
    console.error("Signup error:", error);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
