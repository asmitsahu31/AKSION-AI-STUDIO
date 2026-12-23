import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { generations } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import HistoryClient from "./history-client";

export default async function HistoryPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  // Fetch all generations for the user, ordered by newest first
  const userGenerations = await db
    .select()
    .from(generations)
    .where(eq(generations.userId, userId))
    .orderBy(desc(generations.createdAt));

  // Sanitize for client component
  const typedGenerations = userGenerations.map(gen => ({
    id: gen.id,
    type: gen.type,
    url: gen.url,
    prompt: gen.prompt,
    aspectRatio: gen.aspectRatio,
    duration: gen.duration,
    createdAt: gen.createdAt.toISOString()
  }));

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-bold tracking-tight">Your Vault</h2>
        <p className="text-sm text-muted-foreground">Access and organize all your past AI generations.</p>
      </div>

      <HistoryClient initialGenerations={typedGenerations} />
    </div>
  );
}
