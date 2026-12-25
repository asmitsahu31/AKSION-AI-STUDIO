import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/api-auth";
import { withCredits } from "@/lib/credits";
import { errorResponse } from "@/lib/errors";
import { saveGeneration } from "@/lib/generations";
import { voiceCost } from "@/lib/pricing";
import { generateSpeech } from "@/lib/providers";
import { voiceRequest } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const { prompt, voice, speed, model } = voiceRequest.parse(await req.json());
    const cost = voiceCost(model);
    const row = await withCredits(db, userId, cost, `Voice (${voice})`, async () =>
      saveGeneration({ userId, type: "voice", prompt, metadata: { voice, speed, model, cost } }, await generateSpeech(prompt, voice, speed, model)));
    return NextResponse.json({ ...row, audioUrl: row.url, voice });
  } catch (error) {
    return errorResponse(error, "VOICE");
  }
}
