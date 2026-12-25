import { NextResponse } from "next/server";
import { requireUser } from "@/lib/api-auth";
import { runAssistant } from "@/lib/assistant";
import { withCredits } from "@/lib/credits";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/errors";
import { TEXT_COST } from "@/lib/pricing";
import { completeChat } from "@/lib/providers";
import { assistantRequest } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const { task, text } = assistantRequest.parse(await req.json());
    const output = await withCredits(db, userId, TEXT_COST, `Business assistant (${task})`, () =>
      runAssistant(task, text, (messages) => completeChat(messages, true)));
    return NextResponse.json({ task, output });
  } catch (error) {
    return errorResponse(error, "ASSISTANT");
  }
}
