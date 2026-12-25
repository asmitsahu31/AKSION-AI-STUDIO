import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/api-auth";
import { withCredits } from "@/lib/credits";
import { errorResponse } from "@/lib/errors";
import { saveGeneration } from "@/lib/generations";
import { clipCost, imageSize } from "@/lib/pricing";
import { generateImage } from "@/lib/providers";
import { clipRequest } from "@/lib/validation";

export const maxDuration = 60;

// Makes the still frame. The browser then adds the camera movement on a canvas and records the clip.
export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const { prompt, aspectRatio, duration, cameraMotion } = clipRequest.parse(await req.json());
    const cost = clipCost(duration);
    const [width, height] = imageSize(aspectRatio);
    const seed = Math.floor(Math.random() * 1_000_000);

    const row = await withCredits(db, userId, cost, `Animated clip (${duration}s)`, async () =>
      saveGeneration(
        { userId, type: "video", prompt, aspectRatio, duration, seed, metadata: { cameraMotion, cost, clientRendered: true } },
        await generateImage(`${prompt}, cinematic still frame, high detail, beautiful lighting`, width, height, seed),
      ));
    return NextResponse.json({ ...row, imageUrl: row.url });
  } catch (error) {
    return errorResponse(error, "CLIP");
  }
}
