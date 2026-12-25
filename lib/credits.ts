import { and, count, eq, gte, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "@/db/schema";
import { AppError } from "@/lib/errors";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
const { users, creditTransactions } = schema;

export const STARTING_CREDITS = 10;
export const MAX_PER_MINUTE = 10;

/** Creates the user's row on first use, in case the Clerk webhook has not arrived yet. */
export async function ensureUser(db: Database, userId: string) {
  await db
    .insert(users)
    .values({ id: userId, email: `pending-${userId}@users.invalid`, credits: STARTING_CREDITS })
    .onConflictDoNothing();
}

/**
 * Takes credits in ONE conditional UPDATE. The database checks the balance and subtracts in the
 * same step, so two requests at the same moment cannot spend the same credit.
 */
export async function chargeCredits(db: Database, userId: string, cost: number, description: string) {
  await ensureUser(db, userId);
  return db.transaction(async (tx) => {
    // The UPDATE locks this user's row, so the per-minute count below is also safe.
    const [user] = await tx
      .update(users)
      .set({ credits: sql`${users.credits} - ${cost}`, updatedAt: new Date() })
      .where(and(eq(users.id, userId), gte(users.credits, cost)))
      .returning({ credits: users.credits });
    if (!user) throw new AppError(403, `Not enough credits. This needs ${cost}.`);

    const [recent] = await tx
      .select({ total: count() })
      .from(creditTransactions)
      .where(and(
        eq(creditTransactions.userId, userId),
        eq(creditTransactions.type, "usage"),
        gte(creditTransactions.createdAt, sql`now() - interval '1 minute'`),
      ));
    if ((recent?.total ?? 0) >= MAX_PER_MINUTE) {
      throw new AppError(429, "Too many requests. Please wait a minute."); // rolls the charge back
    }

    await tx.insert(creditTransactions).values({ userId, amount: -cost, type: "usage", description });
    return user.credits;
  });
}

export async function refundCredits(db: Database, userId: string, cost: number, description: string) {
  await db.transaction(async (tx) => {
    await tx.update(users).set({ credits: sql`${users.credits} + ${cost}`, updatedAt: new Date() }).where(eq(users.id, userId));
    await tx.insert(creditTransactions).values({ userId, amount: cost, type: "refund", description });
  });
}

/** Charges first, runs the work, and gives the credits back if the work fails. */
export async function withCredits<T>(db: Database, userId: string, cost: number, description: string, work: () => Promise<T>): Promise<T> {
  await chargeCredits(db, userId, cost, description);
  try {
    return await work();
  } catch (error) {
    await refundCredits(db, userId, cost, `Refund: ${description}`);
    throw error;
  }
}
