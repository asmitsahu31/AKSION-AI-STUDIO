import { NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';

// Proxy route that fetches remote images and serves them locally
// Kept only so items saved before version 2 still open; new files come from /api/media.

export async function GET(request: Request) {
  try {
    const { userId } = await auth();
    if (!userId) return NextResponse.json({ error: 'Please sign in.' }, { status: 401 });

    const { searchParams } = new URL(request.url);
    const imageUrl = searchParams.get('url');

    if (!imageUrl) {
      return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 });
    }

    // Validate URL is from a trusted source
    const allowedDomains = [
      'upload.wikimedia.org',
      'commons.wikimedia.org',
      'en.wikipedia.org',
      'images.unsplash.com',
      'source.unsplash.com',
      'image.pollinations.ai',
    ];

    const urlObj = new URL(imageUrl);
    const isAllowed = allowedDomains.some(domain => urlObj.protocol === 'https:' && urlObj.hostname === domain);

    if (!isAllowed) {
      return NextResponse.json({ error: 'Domain not allowed' }, { status: 403 });
    }

    // Fetch the image from the source
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'AksionAIStudio/2.0',
        'Accept': 'image/*',
      },
      redirect: 'error',
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Failed to fetch image: ${response.status}` }, { status: 502 });
    }

    const contentType = response.headers.get('content-type') || '';
    if (!contentType.startsWith('image/') || contentType.startsWith('image/svg')) {
      return NextResponse.json({ error: 'Not an image' }, { status: 502 });
    }
    const buffer = await response.arrayBuffer();

    // Return the image with proper CORS headers
    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=86400',
      },
    });

  } catch (error: any) {
    console.error('[PROXY_IMAGE_ERROR]', error);
    return NextResponse.json({ error: 'Failed to proxy image' }, { status: 500 });
  }
}
