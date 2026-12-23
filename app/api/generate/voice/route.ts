import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users, generations } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, voice = 'alloy', speed = 1, model = 'tts-1' } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Credit cost based on voice model and duration
    let creditCost = 2;
    if (model === 'tts-1-hd') creditCost = 4;
    if (speed > 1.5) creditCost += 1;

    // Verify credits
    let [user] = await db.select().from(users).where(eq(users.id, userId));

    if (!user) {
      const [newDbUser] = await db.insert(users).values({
        id: userId,
        email: "sync@" + userId + ".clerk.accounts",
        credits: 10,
      }).returning();
      user = newDbUser;
    }

    if (user.credits < creditCost) {
      return NextResponse.json({ error: `Insufficient credits. This requires ${creditCost} credits.` }, { status: 403 });
    }

    // Supported voices: alloy, echo, fable, onyx, nova, shimmer
    const voices = ['alloy', 'echo', 'fable', 'onyx', 'nova', 'shimmer'];
    const selectedVoice = voices.includes(voice) ? voice : 'alloy';

    // Generate voice using OpenAI TTS API
    // Using a free TTS API that works without API key for demo purposes
    // For production with better quality, use OpenAI TTS API
    const textForUrl = encodeURIComponent(prompt);
    // Using ttsAPI.xyz - a free public TTS API
    const audioUrl = `https://ttsapi.xyz/api/tts?text=${textForUrl}&voice=${selectedVoice}&speed=${speed}`;

    // Deduct credits
    await db.update(users).set({ credits: user.credits - creditCost }).where(eq(users.id, userId));

    // Save generation
    const [newGeneration] = await db.insert(generations).values({
      userId,
      type: 'voice',
      prompt,
      url: audioUrl,
      aspectRatio: '1:1',
      duration: 0,
      status: 'completed',
      metadata: { voice: selectedVoice, speed, model, creditCost }
    }).returning();

    return NextResponse.json({
      ...newGeneration,
      audioUrl,
      voice: selectedVoice
    });

  } catch (error: any) {
    console.error('[VOICE_GENERATION_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
