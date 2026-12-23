import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/lib/db";
import { users, chatSessions, chatMessages } from "@/db/schema";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { messages, sessionId } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json({ error: "Messages are required" }, { status: 400 });
    }

    // Verify credits - check if user exists. If not, auto-create (robust database fallback sync)
    let [user] = await db.select().from(users).where(eq(users.id, userId));
    if (!user) {
      // Auto-create user row if missing (e.g. webhook missed during DB downtime or migration)
      const [newDbUser] = await db.insert(users).values({
        id: userId,
        email: "sync@" + userId + ".clerk.accounts",  // fallback placeholder, webhook will update with real email later
        credits: 10,
      }).returning();
      user = newDbUser;
    }

    if (user.credits < 1) {
      return NextResponse.json({ error: "Insufficient credits" }, { status: 403 });
    }

    const lastUserMessage = messages[messages.length - 1].content;

    // Resolve or create chat session
    let targetSessionId = sessionId;
    if (!targetSessionId) {
      const [newSession] = await db
        .insert(chatSessions)
        .values({
          userId,
          title: lastUserMessage.substring(0, 40) + (lastUserMessage.length > 40 ? "..." : ""),
        })
        .returning();
      targetSessionId = newSession.id;
    }

    // Save user message to database
    await db.insert(chatMessages).values({
      sessionId: targetSessionId,
      role: "user",
      content: lastUserMessage,
    });

    // Call OpenAI API key check
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      // Mock response if API key is not configured, to keep app fully runnable
      const mockReply = `This is a mock assistant stream response for: "${lastUserMessage}". Add your \`OPENAI_API_KEY\` to your \`.env\` file to see real streaming AI responses in action!

Here is a typescript code sample:
\`\`\`typescript
interface Developer {
  name: string;
  role: string;
  code(): void;
}
\`\`\``;

      // Save mock assistant response to database
      await db.insert(chatMessages).values({
        sessionId: targetSessionId,
        role: "assistant",
        content: mockReply,
      });

      // Deduct 1 credit for chat
      await db
        .update(users)
        .set({ credits: user.credits - 1 })
        .where(eq(users.id, userId));

      return NextResponse.json({
        sessionId: targetSessionId,
        message: {
          role: "assistant",
          content: mockReply,
        },
      });
    }

    // Direct fetch to OpenAI (v1/chat/completions)
    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: messages.map((m: any) => ({ role: m.role, content: m.content })),
        stream: false, // Standard JSON response for simple connection compatibility
      }),
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error?.message || "OpenAI API Call Failed.");
    }

    const assistantReply = data.choices[0].message.content;

    // Save assistant message to database
    await db.insert(chatMessages).values({
      sessionId: targetSessionId,
      role: "assistant",
      content: assistantReply,
    });

    // Deduct credit
    await db
      .update(users)
      .set({ credits: user.credits - 1 })
      .where(eq(users.id, userId));

    return NextResponse.json({
      sessionId: targetSessionId,
      message: {
        role: "assistant",
        content: assistantReply,
      },
    });
  } catch (error: any) {
    console.error("[CHAT_ERROR]", error);
    return NextResponse.json({ error: error.message || "Failed to compile response" }, { status: 500 });
  }
}
