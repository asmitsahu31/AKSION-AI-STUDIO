import "server-only";
import { auth } from "@clerk/nextjs/server";
import { AppError } from "@/lib/errors";

export async function requireUser() {
  const { userId } = await auth();
  if (!userId) throw new AppError(401, "Please sign in.");
  return userId;
}
