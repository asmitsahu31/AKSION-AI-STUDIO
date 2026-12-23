"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users } from "@/db/schema";
import { revalidatePath } from "next/cache";

export async function getUserCredits(userId: string) {
  try {
    const [user] = await db
      .select({ credits: users.credits })
      .from(users)
      .where(eq(users.id, userId));
    return user ? user.credits : 0;
  } catch (error) {
    console.error("Error fetching credits:", error);
    return 0;
  }
}

export async function createUser(user: {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}) {
  try {
    const [newUser] = await db
      .insert(users)
      .values({
        id: user.id,
        email: user.email,
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        imageUrl: user.imageUrl || "",
        credits: 10, // Base credits on signup
      })
      .returning();

    return JSON.parse(JSON.stringify(newUser));
  } catch (error) {
    console.error("Error creating user:", error);
    throw new Error("Failed to create user in database");
  }
}

export async function updateUser(id: string, user: {
  email?: string;
  firstName?: string;
  lastName?: string;
  imageUrl?: string;
}) {
  try {
    // Only update fields that are provided
    const updateData: any = {};
    if (user.email) updateData.email = user.email;
    if (user.firstName !== undefined) updateData.firstName = user.firstName;
    if (user.lastName !== undefined) updateData.lastName = user.lastName;
    if (user.imageUrl) updateData.imageUrl = user.imageUrl;

    updateData.updatedAt = new Date();

    const [updatedUser] = await db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();

    return JSON.parse(JSON.stringify(updatedUser));
  } catch (error) {
    console.error("Error updating user:", error);
    throw new Error("Failed to update user in database");
  }
}

export async function deleteUser(id: string) {
  try {
    const [deletedUser] = await db
      .delete(users)
      .where(eq(users.id, id))
      .returning();

    return JSON.parse(JSON.stringify(deletedUser));
  } catch (error) {
    console.error("Error deleting user:", error);
    throw new Error("Failed to delete user in database");
  }
}
