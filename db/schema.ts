import { sql } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  boolean,
  integer,
  jsonb,
  pgEnum,
  customType,
} from "drizzle-orm/pg-core";

export const generationTypeEnum = pgEnum("generation_type", ["image", "video", "voice"]);
export const statusEnum = pgEnum("generation_status", ["pending", "completed", "failed"]);
export const roleEnum = pgEnum("message_role", ["user", "assistant"]);

// Users table
export const users = pgTable("users", {
  id: text("id").primaryKey(),                     // Clerk user ID
  email: text("email").notNull().unique(),
  firstName: text("first_name"),
  lastName: text("last_name"),
  imageUrl: text("image_url"),
  credits: integer("credits").notNull().default(10),
  isAdmin: boolean("is_admin").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Generations table (handles both images and videos)
export const generations = pgTable("generations", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  type: generationTypeEnum("type").notNull(),
  prompt: text("prompt").notNull(),
  negativePrompt: text("negative_prompt"),
  url: text("url").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  aspectRatio: text("aspect_ratio").default("1:1"),
  resolution: text("resolution"),
  duration: integer("duration"),     // For videos, in seconds
  seed: integer("seed"),
  status: statusEnum("status").notNull().default("pending"),
  isFavorite: boolean("is_favorite").notNull().default(false),
  metadata: jsonb("metadata").$type<Record<string, unknown>>(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

const bytea = customType<{ data: Buffer; driverData: Uint8Array }>({
  dataType: () => "bytea",
  fromDriver: (value) => Buffer.from(value),
});

// The generated file itself, so history keeps working if a provider link expires.
export const mediaFiles = pgTable("media_files", {
  generationId: text("generation_id").primaryKey().references(() => generations.id, { onDelete: "cascade" }),
  mimeType: text("mime_type").notNull(),
  data: bytea("data").notNull(),
});

// Chat sessions table
export const chatSessions = pgTable("chat_sessions", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull().default("New Chat"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Chat messages table
export const chatMessages = pgTable("chat_messages", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  sessionId: text("session_id").notNull().references(() => chatSessions.id, { onDelete: "cascade" }),
  role: roleEnum("role").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Credit transactions table
export const creditTransactions = pgTable("credit_transactions", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: integer("amount").notNull(),
  type: text("type").notNull(),      // "purchase", "usage", "refund", "bonus"
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// Prompt library table
export const promptLibrary = pgTable("prompt_library", {
  id: text("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  prompt: text("prompt").notNull(),
  category: text("category"),
  tags: text("tags").array(),
  isPublic: boolean("is_public").notNull().default(false),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});
