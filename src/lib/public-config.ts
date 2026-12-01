import { DEFAULT_BATCHES } from "./constants";
import { getActiveBatches, getOrCreateProgramConfig } from "./prisma";

export interface PublicProgramData {
  regFeeOption1: number;
  regFeeOption2: number;
  onlineProgramFee: number;
  offlineProgramFee: number;
  adjustRegFeeAgainstProgramFee: boolean;
  stipendMaxText: string;
  stipendEligibility: string;
  stipendCriteria: string;
  stipendWhoPays: string;
  stipendPaymentDate: string;
  stipendDisclaimer: string;
  batches: { name: string; startDate: string }[];
  turnstileSiteKey: string;
}

export async function getSafePublicProgramData(): Promise<PublicProgramData> {
  const turnstileSiteKey = process.env.TURNSTILE_SITE_KEY?.trim() || "";
  try {
    const [config, batches] = await Promise.all([
      getOrCreateProgramConfig(),
      getActiveBatches(),
    ]);
    return {
      regFeeOption1: config.regFeeOption1,
      regFeeOption2: config.regFeeOption2,
      onlineProgramFee: config.onlineProgramFee,
      offlineProgramFee: config.offlineProgramFee,
      adjustRegFeeAgainstProgramFee: config.adjustRegFeeAgainstProgramFee,
      stipendMaxText: config.stipendMaxText,
      stipendEligibility: config.stipendEligibility,
      stipendCriteria: config.stipendCriteria,
      stipendWhoPays: config.stipendWhoPays,
      stipendPaymentDate: config.stipendPaymentDate,
      stipendDisclaimer: config.stipendDisclaimer,
      batches: batches.map((b) => ({ name: b.name, startDate: b.startDate })),
      turnstileSiteKey,
    };
  } catch {
    return {
      regFeeOption1: 500,
      regFeeOption2: 1000,
      onlineProgramFee: 3000,
      offlineProgramFee: 16000,
      adjustRegFeeAgainstProgramFee: false,
      stipendMaxText: "up to ₹20,000-₹25,000 per month",
      stipendEligibility:
        "Open to enrolled trainees who complete Month 1-2 foundational training and mini-projects and progress into the Month 3 live internship phase.",
      stipendCriteria:
        "[CRITERIA: Attendance, project milestones, technical review scores, code/deliverable quality, and mentor evaluation]",
      stipendWhoPays: "Korlance (for qualifying Month 3 live project contributors)",
      stipendPaymentDate:
        "Evaluated after Month 3 internship review and processed within 15 business days of evaluation sign-off.",
      stipendDisclaimer: "Stipend is not guaranteed and depends on performance evaluation.",
      batches: DEFAULT_BATCHES.map((b) => ({ name: b.name, startDate: b.startDate })),
      turnstileSiteKey,
    };
  }
}
