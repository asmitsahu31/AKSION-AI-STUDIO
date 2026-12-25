import "server-only";
import { AppError } from "@/lib/errors";

export type MediaFile = { data: Buffer; mimeType: string };
const MAX_BYTES = 8 * 1024 * 1024;

async function download(url: string, init: RequestInit, kind: "image" | "audio"): Promise<MediaFile> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(50_000) });
  } catch {
    throw new AppError(502, `The ${kind} service did not answer. Your credits were returned.`);
  }
  const mimeType = (res.headers.get("content-type") ?? "").split(";")[0]!.trim();
  if (!res.ok || !mimeType.startsWith(`${kind}/`) || mimeType === "image/svg+xml") {
    console.error(`[PROVIDER] ${kind} request failed: HTTP ${res.status} ${mimeType}`);
    throw new AppError(502, `The ${kind} service is not available right now. Your credits were returned.`);
  }
  const data = Buffer.from(await res.arrayBuffer());
  if (data.length === 0 || data.length > MAX_BYTES) throw new AppError(502, `The ${kind} service sent an unusable file. Your credits were returned.`);
  return { data, mimeType };
}

export const downloadPhoto = (url: string) => download(url, { headers: { "User-Agent": "AksionAIStudio/2.0" } }, "image");

export function generateImage(prompt: string, width: number, height: number, seed: number) {
  const key = process.env.POLLINATIONS_API_KEY;
  const base = key ? "https://gen.pollinations.ai/image/" : "https://image.pollinations.ai/prompt/";
  const query = new URLSearchParams({ width: String(width), height: String(height), seed: String(seed), model: "flux", nologo: "true" });
  return download(`${base}${encodeURIComponent(prompt)}?${query}`, { headers: key ? { Authorization: `Bearer ${key}` } : {} }, "image");
}

export function generateSpeech(text: string, voice: string, speed: number, model: string) {
  const key = process.env.OPENAI_API_KEY;
  if (!key) throw new AppError(503, "Voice is not set up yet. Add OPENAI_API_KEY to the server settings.");
  return download("https://api.openai.com/v1/audio/speech", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({ model, voice, speed, input: text, response_format: "mp3" }),
  }, "audio");
}

/** Works with OpenAI or any service that offers the same chat API (set LLM_BASE_URL and LLM_MODEL). */
export async function completeChat(messages: { role: string; content: string }[], json = false): Promise<string> {
  const key = process.env.LLM_API_KEY || process.env.OPENAI_API_KEY;
  if (!key) throw new AppError(503, "The AI model is not set up yet. Add LLM_API_KEY to the server settings.");
  const base = (process.env.LLM_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  let res: Response;
  try {
    res = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({
        model: process.env.LLM_MODEL || "gpt-4o-mini",
        messages,
        ...(json ? { response_format: { type: "json_object" } } : {}),
      }),
      signal: AbortSignal.timeout(25_000),
    });
  } catch {
    throw new AppError(502, "The AI model did not answer. Your credit was returned.");
  }
  if (!res.ok) {
    console.error(`[LLM] HTTP ${res.status}`, (await res.text()).slice(0, 300));
    throw new AppError(502, "The AI model is not available right now. Your credit was returned.");
  }
  const content = (await res.json())?.choices?.[0]?.message?.content;
  if (typeof content !== "string" || !content.trim()) throw new AppError(502, "The AI model sent an empty answer. Your credit was returned.");
  return content;
}
