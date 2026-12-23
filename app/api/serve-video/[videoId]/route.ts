import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

const VIDEO_DIR = path.join(process.cwd(), '.aksion-videos');

export async function GET(
  request: Request,
  { params }: { params: Promise<{ videoId: string }> }
) {
  try {
    const { videoId } = await params;

    // Sanitize the videoId to prevent path traversal
    const safeId = videoId.replace(/[^a-zA-Z0-9\-_]/g, '');
    const videoPath = path.join(VIDEO_DIR, `${safeId}.mp4`);

    if (!fs.existsSync(videoPath)) {
      return NextResponse.json({ error: 'Video not found' }, { status: 404 });
    }

    const videoBuffer = fs.readFileSync(videoPath);

    return new NextResponse(videoBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Length': String(videoBuffer.length),
        'Cache-Control': 'public, max-age=86400',
      },
    });
  } catch (error: any) {
    console.error('[SERVE_VIDEO_ERROR]', error);
    return NextResponse.json({ error: 'Failed to serve video' }, { status: 500 });
  }
}
