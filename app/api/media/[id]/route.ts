import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { generations, mediaFiles } from "@/db/schema";
import { requireUser } from "@/lib/api-auth";
import { AppError, errorResponse } from "@/lib/errors";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUser();
    const { id } = await params;
    const [file] = await db
      .select({ data: mediaFiles.data, mimeType: mediaFiles.mimeType })
      .from(mediaFiles)
      .innerJoin(generations, eq(generations.id, mediaFiles.generationId))
      .where(and(eq(mediaFiles.generationId, id), eq(generations.userId, userId))); // owners only
    if (!file) throw new AppError(404, "File not found");
    return new Response(new Uint8Array(file.data), {
      headers: { "Content-Type": file.mimeType, "Cache-Control": "private, max-age=86400", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    return errorResponse(error, "MEDIA");
  }
}
