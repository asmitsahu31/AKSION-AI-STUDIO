import { NextResponse } from 'next/server';

// Proxy route that fetches remote images and serves them locally
// This bypasses CORS restrictions for Wikipedia/Wikimedia/Unsplash images

export async function GET(request: Request) {
  try {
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
    const isAllowed = allowedDomains.some(domain => urlObj.hostname === domain || urlObj.hostname.endsWith('.' + domain));

    if (!isAllowed) {
      return NextResponse.json({ error: 'Domain not allowed' }, { status: 403 });
    }

    // Fetch the image from the source
    const response = await fetch(imageUrl, {
      headers: {
        'User-Agent': 'AksionAI/1.0 (https://aksion.ai)',
        'Accept': 'image/*',
      },
      redirect: 'follow',
    });

    if (!response.ok) {
      return NextResponse.json({ error: `Failed to fetch image: ${response.status}` }, { status: 502 });
    }

    const contentType = response.headers.get('content-type') || 'image/jpeg';
    const buffer = await response.arrayBuffer();

    // Return the image with proper CORS headers
    return new NextResponse(Buffer.from(buffer), {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
      },
    });

  } catch (error: any) {
    console.error('[PROXY_IMAGE_ERROR]', error);
    return NextResponse.json({ error: 'Failed to proxy image' }, { status: 500 });
  }
}
