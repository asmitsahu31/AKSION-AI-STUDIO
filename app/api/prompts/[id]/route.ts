import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { promptLibrary } from "@/db/schema";
import { requireUser } from "@/lib/api-auth";
import { db } from "@/lib/db";
import { AppError, errorResponse } from "@/lib/errors";

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await requireUser();
    const { id } = await params;
    const [gone] = await db.delete(promptLibrary)
      .where(and(eq(promptLibrary.id, id), eq(promptLibrary.userId, userId)))
      .returning({ id: promptLibrary.id });
    if (!gone) throw new AppError(404, "Prompt not found");
    return NextResponse.json({ ok: true });
  } catch (error) {
    return errorResponse(error, "PROMPTS");
  }
}
