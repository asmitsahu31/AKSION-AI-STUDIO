import { NextResponse } from 'next/server';

interface WikiSearchResult {
  title: string;
  pageid: number;
  thumbnail?: { source: string; width: number; height: number };
  originalimage?: { source: string; width: number; height: number };
  description?: string;
}

async function searchWikipedia(query: string): Promise<string | null> {
  try {
    // Step 1: Search Wikipedia for matching articles
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=5&format=json`;
    const searchRes = await fetch(searchUrl, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const searchData = await searchRes.json();

    if (!searchData.query?.search?.length) return null;

    // Step 2: Get the best matching article's images (prioritize first result)
    for (const result of searchData.query.search.slice(0, 3)) {
      const title = result.title;
      const imgUrl = await getArticleImage(title);
      if (imgUrl) return imgUrl;
    }

    return null;
  } catch (error) {
    console.error('[WIKI_SEARCH_ERROR]', error);
    return null;
  }
}

async function getArticleImage(title: string): Promise<string | null> {
  try {
    const url = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1200&pilicense=any`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const data = await res.json();
    const pages = data.query?.pages;
    if (!pages) return null;

    const pageId = Object.keys(pages)[0];
    const page = pages[pageId];
    if (page?.thumbnail?.source) {
      // Upgrade thumbnail URL to higher resolution
      let imgUrl = page.thumbnail.source;
      imgUrl = imgUrl.replace(/\/\d+px-/, '/1200px-');
      return imgUrl;
    }

    return null;
  } catch (error) {
    console.error('[WIKI_IMAGE_ERROR]', error);
    return null;
  }
}

async function searchWikimediaCommons(query: string): Promise<string | null> {
  try {
    const url = `https://commons.wikimedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query + ' portrait photograph')}&srnamespace=6&srlimit=5&format=json`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'AksionAI/1.0 (https://aksion.ai)' }
    });
    const data = await res.json();

    if (!data.query?.search?.length) return null;

    // Get the actual file URLs for the search results
    for (const result of data.query.search.slice(0, 3)) {
      const imgUrl = await getCommonsImage(result.title);
      if (imgUrl) return imgUrl;
    }

    return null;
  } catch (error) {
    console.error('[COMMONS_SEARCH_ERROR]', error);
    return null;
  }
}

async function getCommonsImage(title: string): Promise<string | null> {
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

    if (imageInfo?.thumburl) {
      return imageInfo.thumburl;
    }
    if (imageInfo?.url) {
      return imageInfo.url;
    }

    return null;
  } catch (error) {
    console.error('[COMMONS_IMAGE_ERROR]', error);
    return null;
  }
}

async function searchUnsplashSource(query: string): Promise<string | null> {
  try {
    // Use the Unsplash source random endpoint (free, no API key needed)
    const url = `https://source.unsplash.com/1200x800/?${encodeURIComponent(query)}`;
    const res = await fetch(url, {
      method: 'HEAD',
      redirect: 'follow',
      headers: { 'User-Agent': 'AksionAI/1.0' }
    });
    if (res.ok && res.url && !res.url.includes('unsplash.com/404')) {
      return res.url;
    }
    return null;
  } catch (error) {
    return null;
  }
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get('q');

    if (!query) {
      return NextResponse.json({ error: 'Search query is required' }, { status: 400 });
    }

    console.log(`[SEARCH] Searching for: "${query}"`);

    // Try Wikipedia first (best quality for real people/things)
    let imageUrl = await searchWikipedia(query);

    // If no Wikipedia result, try Wikimedia Commons
    if (!imageUrl) {
      imageUrl = await searchWikimediaCommons(query);
    }

    // If still nothing, try Unsplash
    if (!imageUrl) {
      imageUrl = await searchUnsplashSource(query);
    }

    if (!imageUrl) {
      return NextResponse.json({ error: 'No results found' }, { status: 404 });
    }

    console.log(`[SEARCH] Found image: ${imageUrl}`);

    return NextResponse.json({
      url: imageUrl,
      query,
      source: imageUrl.includes('wikipedia') ? 'Wikipedia' :
              imageUrl.includes('wikimedia') ? 'Wikimedia Commons' : 'Unsplash'
    });

  } catch (error: any) {
    console.error('[SEARCH_ERROR]', error);
    return NextResponse.json({ error: 'Search failed' }, { status: 500 });
  }
}
