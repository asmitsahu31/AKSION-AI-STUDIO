import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { requireUser } from "@/lib/api-auth";
import { withCredits } from "@/lib/credits";
import { AppError, errorResponse } from "@/lib/errors";
import { saveGeneration } from "@/lib/generations";
import { findPhoto } from "@/lib/photo-search";
import { imageCost, imageSize } from "@/lib/pricing";
import { downloadPhoto, generateImage } from "@/lib/providers";
import { imageRequest } from "@/lib/validation";

export const maxDuration = 60;

const STYLE = {
  normal: "",
  hd: ", photorealistic, professional photography, cinematic lighting",
  "4k": ", ultra high definition, professional studio lighting, highly detailed",
  comic: ", graphic novel style, bold ink outlines, vibrant colors, cel-shaded",
};

export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const input = imageRequest.parse(await req.json());
    const { quality, aspectRatio, isRegenerate } = input;
    const cost = imageCost(quality, isRegenerate, input.regenerateType);
    const seed = input.seed ?? Math.floor(Math.random() * 1_000_000);
    const [width, height] = imageSize(aspectRatio, quality);

    const row = await withCredits(db, userId, cost, `Image (${quality})`, async () => {
      const details = { userId, type: "image" as const, aspectRatio, seed };
      if (quality === "real-time") {
        const url = await findPhoto(input.prompt.split(",")[0]!, seed);
        if (!url) throw new AppError(404, "No matching photo was found. Your credits were returned.");
        return saveGeneration({ ...details, prompt: input.prompt, metadata: { quality, cost, source: url } }, await downloadPhoto(url));
      }
      const prompt = input.prompt + STYLE[quality];
      return saveGeneration({ ...details, prompt, resolution: `${width}x${height}`, metadata: { quality, cost } }, await generateImage(prompt, width, height, seed));
    });
    return NextResponse.json(row);
  } catch (error) {
    return errorResponse(error, "IMAGE");
  }
}
