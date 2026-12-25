// Pure pricing and size rules, kept apart from the routes so they are easy to test.
export const IMAGE_QUALITIES = ["normal", "hd", "4k", "comic", "real-time"] as const;
export const REGENERATE_TYPES = ["minor", "clothing", "all"] as const;
export const ASPECT_RATIOS = ["1:1", "16:9", "9:16"] as const;

export type ImageQuality = (typeof IMAGE_QUALITIES)[number];
export type RegenerateType = (typeof REGENERATE_TYPES)[number];
export type AspectRatio = (typeof ASPECT_RATIOS)[number];

export const TEXT_COST = 1;

export function imageCost(quality: ImageQuality, isRegenerate = false, type: RegenerateType = "minor") {
  if (isRegenerate) return { minor: 1, clothing: 2, all: 3 }[type];
  return { normal: 1, hd: 2, "4k": 3, comic: 4, "real-time": 5 }[quality];
}

export function clipCost(duration: 4 | 6 | 8) {
  return { 4: 5, 6: 10, 8: 15 }[duration];
}

export function voiceCost(model: "tts-1" | "tts-1-hd") {
  return model === "tts-1-hd" ? 4 : 2;
}

export function imageSize(ratio: AspectRatio, quality: ImageQuality = "hd"): [number, number] {
  if (quality === "normal") {
    return { "1:1": [768, 768], "16:9": [1024, 576], "9:16": [576, 1024] }[ratio] as [number, number];
  }
  if (quality === "4k") {
    return { "1:1": [1024, 1024], "16:9": [1344, 768], "9:16": [768, 1344] }[ratio] as [number, number];
  }
  return { "1:1": [1024, 1024], "16:9": [1280, 720], "9:16": [720, 1280] }[ratio] as [number, number];
}
