import { IMAGE_HOSTS } from '@/lib/imageHosts';

const HOST_PATTERNS = IMAGE_HOSTS.map(
  (h) => new RegExp('^' + h.replace(/\./g, '\\.').replace(/^\*\\\./, '[^.]+\\.') + '$'),
);

/** True for local /public images and https images on an allow-listed host (see imageHosts.ts). */
export function canOptimize(src: string | null | undefined): boolean {
  if (!src) return false;
  if (src.startsWith('/') && !src.startsWith('//')) return true;
  try {
    const url = new URL(src);
    return url.protocol === 'https:' && HOST_PATTERNS.some((p) => p.test(url.hostname));
  } catch {
    return false;
  }
}

export function isVideo(url: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(url);
}

/**
 * URL of a resized/compressed copy from Next's image optimizer, for places that can't use <Image>
 * (e.g. CSS backgrounds). `width` must be one of Next's sizes (16…384, 640, 750, 828, 1080, 1200, 1920,
 * 2048, 3840) and `quality` one of images.qualities in next.config.ts. Other hosts get the original URL.
 */
export function optimizedSrc(src: string, width: number, quality: 50 | 75 = 75): string {
  return canOptimize(src) ? `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}` : src;
}
