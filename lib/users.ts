import "server-only";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { STARTING_CREDITS } from "@/lib/credits";

// Called only by the signed Clerk webhook. These must never be exported from a "use server" file:
// that would let any visitor call them.
type ClerkUser = { id: string; email: string; firstName: string; lastName: string; imageUrl: string };

export async function saveUser({ id, ...details }: ClerkUser) {
  await db
    .insert(users)
    .values({ id, ...details, credits: STARTING_CREDITS })
    .onConflictDoUpdate({ target: users.id, set: { ...details, updatedAt: new Date() } });
}

export async function deleteUser(id: string) {
  await db.delete(users).where(eq(users.id, id));
}
