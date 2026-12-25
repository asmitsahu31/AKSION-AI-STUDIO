import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { chatMessages, chatSessions } from "@/db/schema";
import { requireUser } from "@/lib/api-auth";
import { withCredits } from "@/lib/credits";
import { db } from "@/lib/db";
import { AppError, errorResponse } from "@/lib/errors";
import { TEXT_COST } from "@/lib/pricing";
import { completeChat } from "@/lib/providers";
import { chatRequest } from "@/lib/validation";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const userId = await requireUser();
    const { messages, sessionId } = chatRequest.parse(await req.json());
    const question = messages[messages.length - 1]!.content;

    if (sessionId) {
      const [own] = await db.select({ id: chatSessions.id }).from(chatSessions)
        .where(and(eq(chatSessions.id, sessionId), eq(chatSessions.userId, userId)));
      if (!own) throw new AppError(404, "Chat not found");
    }

    const result = await withCredits(db, userId, TEXT_COST, "Chat message", async () => {
      const answer = await completeChat(messages);
      // Saved only after the model answers, so a failed request leaves no half-finished chat.
      return db.transaction(async (tx) => {
        let id = sessionId;
        if (!id) {
          const [session] = await tx.insert(chatSessions).values({ userId, title: question.slice(0, 40) }).returning({ id: chatSessions.id });
          id = session!.id;
        }
        await tx.insert(chatMessages).values({ sessionId: id, role: "user", content: question });
        await tx.insert(chatMessages).values({ sessionId: id, role: "assistant", content: answer });
        return { sessionId: id, message: { role: "assistant", content: answer } };
      });
    });
    return NextResponse.json(result);
  } catch (error) {
    return errorResponse(error, "CHAT");
  }
}
