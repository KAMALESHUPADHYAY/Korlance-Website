import { z } from "zod";
import { DOMAIN_NAMES, INDIAN_STATES, QUALIFICATIONS } from "./constants";
import { sanitizeText } from "./sanitize";

const gmailRegex = /^[a-zA-Z0-9._%+-]+@gmail\.com$/i;
const indianMobileRegex = /^[6-9]\d{9}$/;

export const registrationInputSchema = z.object({
  fullName: z
    .string()
    .transform((v) => sanitizeText(v, 100))
    .refine((v) => v.length >= 2 && v.length <= 100, {
      message: "Full name must be between 2 and 100 characters.",
    }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Enter a valid email address.")
    .refine((v) => gmailRegex.test(v), {
      message: "Please enter a valid @gmail.com address.",
    }),
  mobile: z
    .string()
    .trim()
    .transform((v) => v.replace(/\D/g, ""))
    .refine((v) => indianMobileRegex.test(v), {
      message: "Enter a valid 10-digit Indian mobile number starting with 6-9.",
    }),
  state: z
    .string()
    .transform((v) => sanitizeText(v, 60))
    .refine((v) => INDIAN_STATES.includes(v), {
      message: "Select a valid Indian state.",
    }),
  city: z
    .string()
    .transform((v) => sanitizeText(v, 80))
    .refine((v) => v.length >= 2, {
      message: "Select or enter a valid city.",
    }),
  collegeOrOrg: z
    .string()
    .transform((v) => sanitizeText(v, 150))
    .refine((v) => v.length >= 2, {
      message: "Enter your college or organisation name.",
    }),
  qualification: z.enum(QUALIFICATIONS, {
    error: "Select a valid qualification.",
  }),
  graduationYear: z
    .string()
    .trim()
    .refine((v) => /^(20\d{2}|1st Year|2nd Year|3rd Year|4th Year|Graduated)$/i.test(v), {
      message: "Select a valid year of study or graduation year.",
    }),
  domain: z.enum(DOMAIN_NAMES, {
    error: "Select a valid training domain.",
  }),
  mode: z.enum(["ONLINE", "OFFLINE"], {
    error: "Select Online or Offline mode.",
  }),
  preferredBatch: z
    .string()
    .transform((v) => sanitizeText(v, 100))
    .refine((v) => v.length >= 2, {
      message: "Select a preferred batch.",
    }),
  regChoiceAmount: z.coerce
    .number()
    .int()
    .positive("Select a valid registration amount."),
  agreedLegal: z.literal(true, {
    error: "You must accept the Terms, Refund Policy, and Privacy Policy.",
  }),
  agreedPerformanceTerms: z.literal(true, {
    error:
      "You must confirm understanding that the internship is in Month 3 and stipend is performance-based.",
  }),
  turnstileToken: z.string().optional().default(""),
});

export const otpRequestSchema = z.object({
  registrationCode: z.string().trim().min(5).max(40),
  email: z.string().trim().toLowerCase().email(),
  turnstileToken: z.string().optional().default(""),
});

export const otpVerifySchema = z.object({
  registrationCode: z.string().trim().min(5).max(40),
  email: z.string().trim().toLowerCase().email(),
  otp: z.string().trim().regex(/^\d{6}$/, "OTP must be 6 digits."),
});

export const stage2OrderSchema = z.object({
  registrationCode: z.string().trim().min(5).max(40),
});

export const adminLoginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1, "Password is required.").max(200),
  otp: z.string().trim().optional(),
});

export const adminRegistrationUpdateSchema = z.object({
  status: z
    .enum([
      "REGISTRATION_PENDING",
      "REGISTERED",
      "FEE_PENDING",
      "ENROLLED",
      "TRAINING",
      "INTERNSHIP",
      "COMPLETED",
      "FAILED",
      "REFUNDED",
    ])
    .optional(),
  adminNotes: z
    .string()
    .max(1000)
    .transform((v) => sanitizeText(v, 1000))
    .optional(),
  reason: z
    .string()
    .max(300)
    .transform((v) => sanitizeText(v, 300))
    .optional(),
});

export const adminConfigUpdateSchema = z.object({
  regFeeOption1: z.coerce.number().int().min(100).max(50000),
  regFeeOption2: z.coerce.number().int().min(100).max(50000),
  onlineProgramFee: z.coerce.number().int().min(500).max(200000),
  offlineProgramFee: z.coerce.number().int().min(500).max(200000),
  adjustRegFeeAgainstProgramFee: z.boolean(),
  stipendMaxText: z.string().transform((v) => sanitizeText(v, 120)).refine((v) => v.length >= 4),
  stipendEligibility: z.string().transform((v) => sanitizeText(v, 600)).refine((v) => v.length >= 10),
  stipendCriteria: z.string().transform((v) => sanitizeText(v, 1200)).refine((v) => v.length >= 5),
  stipendWhoPays: z.string().transform((v) => sanitizeText(v, 300)).refine((v) => v.length >= 3),
  stipendPaymentDate: z.string().transform((v) => sanitizeText(v, 300)).refine((v) => v.length >= 5),
  stipendDisclaimer: z.string().transform((v) => sanitizeText(v, 400)).refine((v) => v.length >= 10),
});

export const adminBatchSchema = z.object({
  name: z.string().transform((v) => sanitizeText(v, 80)).refine((v) => v.length >= 3),
  startDate: z.string().transform((v) => sanitizeText(v, 40)).refine((v) => v.length >= 4),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(10),
});

export const adminCertificateCreateSchema = z.object({
  registrationId: z.string().trim().min(5),
  certificateType: z.enum(["TRAINING", "INTERNSHIP"]),
  startDate: z.string().transform((v) => sanitizeText(v, 40)).refine((v) => v.length >= 4),
  endDate: z.string().transform((v) => sanitizeText(v, 40)).refine((v) => v.length >= 4),
});
