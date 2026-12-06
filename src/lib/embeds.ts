export type EmbedPlatform = 'soundcloud' | 'bandcamp' | 'youtube';

// Pasted embed code may only point at the platform's own player hosts, over https.
const EMBED_HOSTS: Record<EmbedPlatform, string[]> = {
  soundcloud: ['w.soundcloud.com'],
  bandcamp: ['bandcamp.com'],
  youtube: ['www.youtube.com', 'youtube.com', 'www.youtube-nocookie.com'],
};

function extractIframeSrc(input: string): string | null {
  const match = input.match(/<iframe[^>]*\ssrc=["']([^"']+)["']/i);
  return match ? match[1] : null;
}

function isAllowedEmbed(platform: EmbedPlatform, src: string): boolean {
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && EMBED_HOSTS[platform].includes(url.hostname);
  } catch {
    return false;
  }
}

function youtubeId(url: string): { kind: 'video' | 'playlist'; id: string } | null {
  const listMatch = url.match(/[?&]list=([a-zA-Z0-9_-]+)/);
  if (listMatch) return { kind: 'playlist', id: listMatch[1] };
  const videoMatch = url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{11})/);
  if (videoMatch) return { kind: 'video', id: videoMatch[1] };
  return null;
}

/** Returns an iframe `src` for the given platform + raw admin input (plain URL or pasted embed code), or null if it can't be embedded (caller should fall back to a link button). */
export function getEmbedSrc(platform: EmbedPlatform, sourceInput: string): string | null {
  const input = sourceInput.trim();
  if (!input) return null;

  const pastedSrc = extractIframeSrc(input);
  if (pastedSrc) return isAllowedEmbed(platform, pastedSrc) ? pastedSrc : null;

  if (platform === 'soundcloud') {
    if (!/^https?:\/\//i.test(input)) return null;
    const encoded = encodeURIComponent(input);
    return `https://w.soundcloud.com/player/?url=${encoded}&color=%2300ffcc&auto_play=false&hide_related=true&show_comments=false&show_user=true&show_reposts=false&show_teaser=false&visual=true`;
  }

  if (platform === 'youtube') {
    const yt = youtubeId(input);
    if (!yt) return null;
    return yt.kind === 'playlist'
      ? `https://www.youtube.com/embed/videoseries?list=${yt.id}`
      : `https://www.youtube.com/embed/${yt.id}`;
  }

  // Bandcamp only exposes embeds via its pasted <iframe> code — a plain URL can't be converted.
  return null;
}
