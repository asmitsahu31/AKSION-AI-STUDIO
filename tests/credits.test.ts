// Runs against a real PostgreSQL engine (PGlite) using the project's own migrations.
import { PGlite } from "@electric-sql/pglite";
import { eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import * as schema from "@/db/schema";
import { chargeCredits, ensureUser, MAX_PER_MINUTE, withCredits, type Database } from "@/lib/credits";

const pg = drizzle(new PGlite(), { schema });
const db = pg as unknown as Database;
const balance = async (id = "u1") => (await db.select().from(schema.users).where(eq(schema.users.id, id)))[0]!.credits;
const setBalance = (credits: number) => db.update(schema.users).set({ credits }).where(eq(schema.users.id, "u1"));

beforeAll(() => migrate(pg, { migrationsFolder: "./drizzle" }));
beforeEach(async () => {
  await db.delete(schema.users);
  await ensureUser(db, "u1");
});

describe("credits", () => {
  it("gives a new user the starting credits only once", async () => {
    await chargeCredits(db, "u1", 4, "test");
    await ensureUser(db, "u1");
    expect(await balance()).toBe(6);
  });

  it("never lets simultaneous requests overspend", async () => {
    await setBalance(3);
    const results = await Promise.allSettled(Array.from({ length: 8 }, () => chargeCredits(db, "u1", 1, "test")));
    expect(results.filter((r) => r.status === "fulfilled")).toHaveLength(3);
    expect(await balance()).toBe(0);
  });

  it("gives credits back when the work fails, and records both steps", async () => {
    await expect(withCredits(db, "u1", 5, "Image", async () => { throw new Error("provider down"); })).rejects.toThrow("provider down");
    expect(await balance()).toBe(10);
    expect((await db.select().from(schema.creditTransactions)).map((t) => t.amount).sort((a, b) => a - b)).toEqual([-5, 5]);
  });

  it("limits requests per minute without charging for the blocked one", async () => {
    await setBalance(100);
    for (let i = 0; i < MAX_PER_MINUTE; i++) await chargeCredits(db, "u1", 1, "test");
    await expect(chargeCredits(db, "u1", 1, "test")).rejects.toMatchObject({ status: 429 });
    expect(await balance()).toBe(100 - MAX_PER_MINUTE);
  });

  it("stores and reads back a media file unchanged", async () => {
    const [g] = await db.insert(schema.generations).values({ userId: "u1", type: "image", prompt: "x", url: "/x" }).returning();
    await db.insert(schema.mediaFiles).values({ generationId: g!.id, mimeType: "image/png", data: Buffer.from([0, 255, 137, 80]) });
    expect([...(await db.select().from(schema.mediaFiles))[0]!.data]).toEqual([0, 255, 137, 80]);
  });
});
