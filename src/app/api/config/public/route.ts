import { NextResponse } from "next/server";
import { getActiveBatches, getOrCreateProgramConfig } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [config, batches] = await Promise.all([
      getOrCreateProgramConfig(),
      getActiveBatches(),
    ]);

    return NextResponse.json({
      config: {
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
      },
      batches: batches.map((b) => ({
        id: b.id,
        name: b.name,
        startDate: b.startDate,
      })),
      turnstileSiteKey: process.env.TURNSTILE_SITE_KEY?.trim() || "",
    });
  } catch (err) {
    console.error("Failed to fetch public config:", err instanceof Error ? err.message : err);
    return NextResponse.json(
      { error: "Unable to load program configuration." },
      { status: 500 }
    );
  }
}
