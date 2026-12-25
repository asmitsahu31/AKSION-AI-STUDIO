import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { promptLibrary } from "@/db/schema";
import { requireUser } from "@/lib/api-auth";
import { ensureUser } from "@/lib/credits";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/errors";
import { promptRequest } from "@/lib/validation";

export async function GET() {
  try {
    const userId = await requireUser();
    return NextResponse.json(
      await db.select().from(promptLibrary).where(eq(promptLibrary.userId, userId)).orderBy(desc(promptLibrary.createdAt)).limit(200));
  } catch (error) {
    return errorResponse(error, "PROMPTS");
  }
}

export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const input = promptRequest.parse(await req.json());
    await ensureUser(db, userId);
    const [row] = await db.insert(promptLibrary).values({ ...input, userId }).returning();
    return NextResponse.json(row, { status: 201 });
  } catch (error) {
    return errorResponse(error, "PROMPTS");
  }
}
