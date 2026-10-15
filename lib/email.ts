import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function sendVerificationEmail(email: string, token: string) {
  const verifyUrl = `${process.env.NEXTAUTH_URL}/verify-email?token=${token}&email=${encodeURIComponent(email)}`;

  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "Verify your Hemalink account",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
        <h1 style="color: #e11d48;">Welcome to Hemalink 🩸</h1>
        <p>You're one step away from joining a community of heroes.</p>
        <p>Please verify your email by clicking the button below:</p>
        <a href="${verifyUrl}" style="display: inline-block; background: linear-gradient(135deg, #ef4444, #e11d48); color: white; padding: 14px 28px; border-radius: 999px; text-decoration: none; font-weight: 600; margin: 16px 0;">
          Verify Email
        </a>
        <p style="color: #666; font-size: 14px;">This link expires in 24 hours.</p>
        <p style="color: #666; font-size: 14px;">If you didn't sign up, you can ignore this email.</p>
      </div>
    `,
  });
}

export async function sendApprovalEmail(email: string, role: string) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "Your Hemalink account has been approved 🎉",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
        <h1 style="color: #e11d48;">You're verified!</h1>
        <p>Your ${role} account has been approved. You can now log in and start saving lives.</p>
      </div>
    `,
  });
}

export async function sendRejectionEmail(email: string, role: string, reason: string) {
  await resend.emails.send({
    from: process.env.EMAIL_FROM!,
    to: email,
    subject: "Update on your Hemalink application",
    html: `
      <div style="font-family: sans-serif; max-width: 500px; margin: 0 auto; padding: 32px;">
        <h2>Application update</h2>
        <p>Unfortunately, we couldn't verify your ${role} account at this time.</p>
        <p><strong>Reason:</strong> ${reason}</p>
        <p>You're welcome to reapply with corrected documents.</p>
      </div>
    `,
  });
}
