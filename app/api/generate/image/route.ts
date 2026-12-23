import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/lib/db';
import { users, generations } from '@/db/schema';
import { eq } from 'drizzle-orm';

// --- Real Photo Search using Wikipedia & Wikimedia Commons ---

function proxyUrl(url: string): string {
  return `/api/proxy-image?url=${encodeURIComponent(url)}`;
}

async function searchWikipediaArticle(query: string): Promise<string[]> {
  try {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=5&format=json`;
    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const searchData = await searchRes.json();

    if (!searchData.query?.search?.length) return [];

    const images: string[] = [];
    for (const result of searchData.query.search.slice(0, 3)) {
      const imgs = await getWikiPageImages(result.title);
      images.push(...imgs);
    }
    return images;
  } catch (error) {
    console.error('[WIKI_SEARCH_ERROR]', error);
    return [];
  }
}

async function getWikiPageImages(title: string): Promise<string[]> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1200&pilicense=any`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const data = await res.json();
    const pages = data.query?.pages;
    if (!pages) return [];

    const pageId = Object.keys(pages)[0];
    const page = pages[pageId];
    const images: string[] = [];

    if (page?.original?.source) images.push(proxyUrl(page.original.source));
    if (page?.thumbnail?.source && !images.includes(page.thumbnail.source)) {
      images.push(proxyUrl(page.thumbnail.source));
    }
    return images;
  } catch (error) {
    return [];
  }
}

async function searchWikimediaCommons(query: string): Promise<string[]> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + ' high quality')}&srnamespace=6&srlimit=5&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const data = await res.json();

    if (!data.query?.search?.length) return [];

    const images: string[] = [];
    for (const result of data.query.search.slice(0, 3)) {
      const imgUrl = await getCommonsFileImage(result.title);
      if (imgUrl) images.push(imgUrl);
    }
    return images;
  } catch (error) {
    console.error('[COMMONS_SEARCH_ERROR]', error);
    return [];
  }
}

async function getCommonsFileImage(title: string): Promise<string | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|size&iiurlwidth=1200&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const data = await res.json();
    const pages = data.query?.pages;
    if (!pages) return null;

    const pageId = Object.keys(pages)[0];
    const page = pages[pageId];
    const imageInfo = page?.imageinfo?.[0];

    if (imageInfo?.thumburl) return proxyUrl(imageInfo.thumburl);
    if (imageInfo?.url) return proxyUrl(imageInfo.url);
    return null;
  } catch (error) {
    return null;
  }
}

// Extract the clean subject name from a prompt by removing scene descriptions and variation tags
function extractSubject(prompt: string): string {
  let subject = prompt.split(',')[0].trim();

  // Remove common scene/action descriptions that users or regeneration append
  const sceneWords = [
    'walking', 'outdoor', 'outdoors', 'indoors', 'sitting', 'standing', 'running',
    'posing', 'wearing', 'looking', 'smiling', 'talking', 'holding', 'standing',
    'portrait', 'photograph', 'photo', 'picture', 'image', 'headshot', 'candid',
    'shot', 'lighting', 'warm', 'cool', 'neon', 'sunset', 'studio', 'street',
    'formal', 'casual', 'vintage', 'retro', 'modern', 'classic', 'bright',
    'dark', 'moody', 'dramatic', 'cinematic', 'high', 'quality', 'resolution',
    'natural', 'ambient', 'golden', 'blue', 'red', 'green', 'purple',
    'professional', 'official', 'closeup', 'close-up', 'wide', 'angle',
    'fashion', 'elegant', 'beauty', 'glamorous', 'artistic', 'creative',
    'on', 'in', 'at', 'the', 'a', 'an', 'with', 'and', 'of', 'from',
    'tint', 'filter', 'style', 'tone', 'palette', 'color', 'colour',
    'candid', 'snapshot', 'frame', 'scene', 'moment', 'day', 'night',
  ];

  // Split into words and filter out scene descriptors
  const words = subject.split(/\s+/);
  const cleanedWords = words.filter(word => {
    const lower = word.toLowerCase().replace(/[^a-z]/g, '');
    return lower.length > 1 && !sceneWords.includes(lower);
  });

  subject = cleanedWords.join(' ');

  // If nothing is left after cleaning, use original
  if (subject.length < 2) {
    subject = prompt.split(',')[0].trim();
  }

  return subject;
}

async function searchRealPhoto(query: string, seed: number = 0): Promise<string | null> {
  // Extract clean subject name (remove scene descriptions)
  const subject = extractSubject(query);
  console.log(`[REAL-PHOTO] Original query: "${query}" → Clean subject: "${subject}"`);

  // Collect all images from Wikipedia
  let images = await searchWikipediaArticle(subject);

  // If clean subject fails, try the original query
  if (images.length === 0 && subject !== query.split(',')[0].trim()) {
    images = await searchWikipediaArticle(query.split(',')[0].trim());
  }

  // If Wikipedia fails, try Wikimedia Commons
  if (images.length === 0) {
    console.log(`[REAL-PHOTO] Wikipedia empty, trying Wikimedia Commons...`);
    images = await searchWikimediaCommons(subject);
  }

  if (images.length > 0) {
    // Pick a different image based on the seed (for regeneration variety)
    const index = seed % images.length;
    console.log(`[REAL-PHOTO] Found ${images.length} images, picking index ${index}`);
    return images[index];
  }

  console.log(`[REAL-PHOTO] No results found for "${subject}"`);
  return null;
}

export async function POST(req: Request) {
  try {
    const { userId } = await auth();

    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { prompt, aspectRatio = '1:1', seed, quality = 'normal', isRegenerate = false, regenerateType = 'minor' } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    // Determine credit cost based on quality or if it is a regeneration
    let creditCost = 1;
    if (isRegenerate) {
      if (regenerateType === 'minor') creditCost = 1;
      else if (regenerateType === 'clothing') creditCost = 2;
      else if (regenerateType === 'all') creditCost = 3;
    } else {
      if (quality === 'hd') creditCost = 2;
      if (quality === '4k') creditCost = 3;
      if (quality === 'comic') creditCost = 4;
      if (quality === 'real-time') creditCost = 5;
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

    if (user.credits < creditCost) {
      return NextResponse.json({ error: `Insufficient credits. This generation requires ${creditCost} credits.` }, { status: 403 });
    }

    // Map aspect ratios to width/height based on quality
    let width = 1024;
    let height = 1024;

    let imageUrl = "";
    let finalPrompt = prompt;
    let randomSeed = Math.floor(Math.random() * 100000);

    if (quality === 'real-time') {
      // Real-time photo search using Wikipedia and Wikimedia Commons
      const searchQuery = prompt.split(',')[0].trim();
      console.log(`[REAL-TIME] Searching for: "${searchQuery}"`);

      imageUrl = await searchRealPhoto(searchQuery);

      if (!imageUrl) {
        // Fallback to Pollinations search if Wikipedia/Commons fails
        const safeQuery = encodeURIComponent(searchQuery);
        const pollinationsUrl = `https://image.pollinations.ai/prompt/${safeQuery}?width=${width}&height=${height}&model=search&nologo=true&seed=${randomSeed}`;
        imageUrl = proxyUrl(pollinationsUrl);
      }

      // Shorter delay for real-time search
      await new Promise((resolve) => setTimeout(resolve, 500));
    } else {
      // Standard AI Generation
      let qualityPromptEnhancement = "";
      let enhanceParam = false;
      let modelParam = "flux"; // Use base flux model which has the absolute best celebrity likeness training

      if (quality === 'hd') {
        qualityPromptEnhancement = ", flawless photorealism, professional portrait photography, smooth clean skin, cinematic lighting";
        if (aspectRatio === '1:1') { width = 1024; height = 1024; }
        else if (aspectRatio === '16:9') { width = 1280; height = 720; }
        else if (aspectRatio === '9:16') { width = 720; height = 1280; }
      } else if (quality === '4k') {
        // Very strict modifier tags focusing on clean, professional photorealism without deeply texturized aging/pores
        qualityPromptEnhancement = ", masterpiece portrait, 8k resolution, ultra high definition realism, professional studio lighting, smooth clear skin, highly detailed but clean complexion, beautifully lit, award winning photography";
        if (aspectRatio === '1:1') { width = 1024; height = 1024; }
        else if (aspectRatio === '16:9') { width = 1344; height = 768; }
        else if (aspectRatio === '9:16') { width = 768; height = 1344; }
      } else if (quality === 'comic') {
        // Comic style enhancements referencing classic comic styles
        qualityPromptEnhancement = ", graphic novel style, highly detailed comic book cover, dc marvel action dynamic comics, bold ink outlines, vibrant colors, hand-drawn illustration, cel-shaded, masterpiece artwork";
        if (aspectRatio === '1:1') { width = 1024; height = 1024; }
        else if (aspectRatio === '16:9') { width = 1280; height = 720; }
        else if (aspectRatio === '9:16') { width = 720; height = 1280; }
      } else { // normal
        if (aspectRatio === '1:1') { width = 768; height = 768; }
        else if (aspectRatio === '16:9') { width = 1024; height = 576; }
        else if (aspectRatio === '9:16') { width = 576; height = 1024; }
      }

      finalPrompt = prompt + qualityPromptEnhancement;
      const safePrompt = encodeURIComponent(finalPrompt);
      const seedParam = seed ? `&seed=${seed}` : `&seed=${randomSeed}`;
      const enhanceStr = enhanceParam ? '&enhance=true' : '';
      imageUrl = `https://image.pollinations.ai/prompt/${safePrompt}?width=${width}&height=${height}&nologo=true&model=${modelParam}${seedParam}${enhanceStr}`;

      // Simulate generation delay
      await new Promise((resolve) => setTimeout(resolve, 2500));
    }

    // Deduct credit
    await db.update(users).set({ credits: user.credits - creditCost }).where(eq(users.id, userId));

    // Save generation
    const [newGeneration] = await db.insert(generations).values({
      userId,
      type: 'image',
      prompt: finalPrompt,
      url: imageUrl,
      aspectRatio,
      resolution: `${width}x${height}`,
      seed: seed ? parseInt(seed) : randomSeed,
      status: 'completed',
      metadata: { quality, creditCost, isRegenerate }
    }).returning();

    return NextResponse.json(newGeneration);

  } catch (error: any) {
    console.error('[IMAGE_GENERATION_ERROR]', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
