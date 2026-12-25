import "server-only";
import { randomUUID } from "node:crypto";
import { db } from "@/lib/db";
import { generations, mediaFiles } from "@/db/schema";
import type { MediaFile } from "@/lib/providers";

type Details = Pick<typeof generations.$inferInsert, "userId" | "type" | "prompt" | "aspectRatio" | "resolution" | "duration" | "seed" | "metadata">;

/** Saves the file and its history entry together, or neither. */
export async function saveGeneration(details: Details, file: MediaFile) {
  const id = randomUUID();
  return db.transaction(async (tx) => {
    const [row] = await tx.insert(generations).values({ ...details, id, url: `/api/media/${id}`, status: "completed" }).returning();
    await tx.insert(mediaFiles).values({ generationId: id, ...file });
    return row!;
  });
}
