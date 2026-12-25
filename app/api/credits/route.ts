import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { users } from "@/db/schema";
import { requireUser } from "@/lib/api-auth";
import { STARTING_CREDITS } from "@/lib/credits";
import { db } from "@/lib/db";
import { errorResponse } from "@/lib/errors";

export async function GET() {
  try {
    const userId = await requireUser();
    const [user] = await db.select({ credits: users.credits }).from(users).where(eq(users.id, userId));
    return NextResponse.json({ credits: user?.credits ?? STARTING_CREDITS });
  } catch (error) {
    return errorResponse(error, "CREDITS");
  }
}
