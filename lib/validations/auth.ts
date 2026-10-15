import { z } from "zod";

export const bloodTypes = [
  "A_POSITIVE", "A_NEGATIVE",
  "B_POSITIVE", "B_NEGATIVE",
  "AB_POSITIVE", "AB_NEGATIVE",
  "O_POSITIVE", "O_NEGATIVE",
] as const;

const baseSignup = {
  email: z.string().email("Please enter a valid email"),
  password: z.string().min(8, "Password must be at least 8 characters"),
  phone: z.string().min(6, "Please enter a valid phone number"),
  address: z.string().min(3, "Address is required"),
  city: z.string().min(2, "City is required"),
  latitude: z.number().optional().nullable(),
  longitude: z.number().optional().nullable(),
  location: z
    .object({
      latitude: z.number(),
      longitude: z.number(),
    })
    .nullable()
    .optional(),
};

export const hospitalSignupSchema = z.object({
  ...baseSignup,
  name: z.string().min(2, "Hospital name is required"),
  licenseNumber: z.string().min(3, "License number is required"),
});

export const donorSignupSchema = z.object({
  ...baseSignup,
  fullName: z.string().min(2, "Full name is required"),
  bloodType: z.enum(bloodTypes),
  dateOfBirth: z.string().refine((val) => {
    const age = (Date.now() - new Date(val).getTime()) / (1000 * 60 * 60 * 24 * 365.25);
    return age >= 18 && age <= 65;
  }, "Donors must be between 18 and 65 years old"),
});

export type HospitalSignupInput = z.infer<typeof hospitalSignupSchema>;
export type DonorSignupInput = z.infer<typeof donorSignupSchema>;
