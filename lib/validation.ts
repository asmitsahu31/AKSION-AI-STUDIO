import { z } from "zod";
import { ASPECT_RATIOS, IMAGE_QUALITIES, REGENERATE_TYPES } from "@/lib/pricing";
import { ASSISTANT_TASKS } from "@/lib/assistant";

const prompt = (max: number) =>
  z.string({ error: "Prompt is required" }).trim().min(1, "Prompt is required").max(max, `Please keep the text under ${max} characters`);

export const imageRequest = z.object({
  prompt: prompt(1000),
  aspectRatio: z.enum(ASPECT_RATIOS).default("1:1"),
  quality: z.enum(IMAGE_QUALITIES).default("normal"),
  seed: z.coerce.number().int().min(0).max(2_147_483_647).optional(),
  isRegenerate: z.boolean().default(false),
  regenerateType: z.enum(REGENERATE_TYPES).default("minor"),
});

export const clipRequest = z.object({
  prompt: prompt(1000),
  aspectRatio: z.enum(ASPECT_RATIOS).default("16:9"),
  duration: z.union([z.literal(4), z.literal(6), z.literal(8)]).default(4),
  cameraMotion: z.string().max(40).default("zoom-in"),
});

export const voiceRequest = z.object({
  prompt: prompt(2000),
  voice: z.enum(["alloy", "echo", "fable", "onyx", "nova", "shimmer"]).default("alloy"),
  speed: z.number().min(0.5).max(1.5).default(1),
  model: z.enum(["tts-1", "tts-1-hd"]).default("tts-1"),
});

export const chatRequest = z.object({
  sessionId: z.string().max(64).nullish(),
  // Only these two roles are accepted, so a caller cannot inject a system message.
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(8000) }))
    .min(1, "Messages are required")
    .max(40, "This chat is too long. Please start a new one."),
});

export const assistantRequest = z.object({
  task: z.enum(ASSISTANT_TASKS),
  text: z.string().trim().min(20, "Please paste at least 20 characters").max(12000, "Please keep the text under 12000 characters"),
});

export const promptRequest = z.object({
  title: z.string().trim().min(1, "Title is required").max(100),
  prompt: prompt(2000),
  category: z.string().trim().max(40).optional(),
});
