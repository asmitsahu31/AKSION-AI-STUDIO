import "server-only";

const headers = { "User-Agent": "AksionAIStudio/2.0" };

async function wiki(host: string, params: Record<string, string>) {
  const res = await fetch(`https://${host}/w/api.php?${new URLSearchParams({ action: "query", format: "json", ...params })}`, {
    headers,
    signal: AbortSignal.timeout(10_000),
  });
  return res.ok ? (await res.json()).query : null;
}

/** Finds a freely licensed photo on Wikimedia Commons. Returns null when nothing matches. */
export async function findPhoto(subject: string, seed: number): Promise<string | null> {
  try {
    const query = await wiki("commons.wikimedia.org", {
      generator: "search", gsrsearch: `${subject} filetype:bitmap`, gsrnamespace: "6", gsrlimit: "8",
      prop: "imageinfo", iiprop: "url", iiurlwidth: "1200",
    });
    const urls = Object.values((query?.pages ?? {}) as Record<string, { imageinfo?: { thumburl?: string }[] }>)
      .map((page) => page.imageinfo?.[0]?.thumburl)
      .filter((url): url is string => !!url && new URL(url).hostname === "upload.wikimedia.org");
    return urls.length ? urls[seed % urls.length]! : null;
  } catch {
    return null;
  }
}
