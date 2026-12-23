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

    const { prompt, aspectRatio = '16:9', duration = 4, cameraMotion = 'zoom-in' } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Dynamic credit cost based on duration
    let creditCost = 5;
    if (duration === 6) creditCost = 10;
    if (duration === 8) creditCost = 15;

    // Verify credits
    let [user] = await db.select().from(users).where(eq(users.id, userId));

    if (!user) {
      const [newDbUser] = await db.insert(users).values({
        id: userId,
        email: "sync@" + userId + ".clerk.accounts",
        credits: 100,
      }).returning();
      user = newDbUser;
    }

    if (user.credits < creditCost) {
      return NextResponse.json({ error: `Insufficient credits. This requires ${creditCost} credits.` }, { status: 403 });
    }

    // Step 1: Generate a high-quality source image using Pollinations AI
    const enhancedPrompt = prompt + ", cinematic still frame, movie quality, high detail, beautiful lighting";
    const safePrompt = encodeURIComponent(enhancedPrompt);
    const randomSeed = Math.floor(Math.random() * 100000);

    let imgWidth = 1280;
    let imgHeight = 720;
    if (aspectRatio === '9:16') { imgWidth = 720; imgHeight = 1280; }
    else if (aspectRatio === '1:1') { imgWidth = 1024; imgHeight = 1024; }

    const rawImageUrl = `https://image.pollinations.ai/prompt/${safePrompt}?width=${imgWidth}&height=${imgHeight}&nologo=true&model=flux&seed=${randomSeed}&enhance=true`;

    // Proxy the image URL so the client-side Canvas can load it (CORS fix)
    const imageUrl = `/api/proxy-image?url=${encodeURIComponent(rawImageUrl)}`;

    console.log(`[VIDEO] Generated source image URL for client-side rendering`);

    // Deduct credits
    await db.update(users).set({ credits: user.credits - creditCost }).where(eq(users.id, userId));

    // Save generation record
    const [newGeneration] = await db.insert(generations).values({
      userId,
      type: 'video',
      prompt,
      url: imageUrl, // The client will use this proxied image to render the video
      aspectRatio,
      duration,
      status: 'completed',
      metadata: { cameraMotion, creditCost, clientRendered: true }
    }).returning();

    return NextResponse.json({
      ...newGeneration,
      imageUrl, // Extra field for client-side video rendering
    });

  } catch (error: any) {
    console.error('[VIDEO_GENERATION_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
