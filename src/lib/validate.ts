// Server-side validation for /api/admin writes: only known fields are kept, types and lengths are
// checked, and every URL must be http(s) (or mailto: where noted) so nothing else can be stored.
import type { Event, ShopItem, SquadMember, TraxxxItem, FeaturedRef } from '@/lib/db';
import { getEmbedSrc, type EmbedPlatform } from '@/lib/embeds';

export class ValidationError extends Error {}

type Body = Record<string, unknown>;

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,79}$/;

export async function readJsonObject(request: Request): Promise<Body> {
  const body = await request.json().catch(() => {
    throw new ValidationError('Request body must be valid JSON');
  });
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw new ValidationError('Request body must be a JSON object');
  return body as Body;
}

export function parseId(raw: string): number {
  const id = Number(raw);
  if (!Number.isSafeInteger(id) || id <= 0) throw new ValidationError('Invalid id');
  return id;
}

function str(body: Body, field: string, max = 500): string {
  const v = body[field];
  if (typeof v !== 'string' || !v.trim()) throw new ValidationError(`${field} is required`);
  if (v.length > max) throw new ValidationError(`${field} is too long`);
  return v;
}

function optStr(body: Body, field: string, max = 5000): string | null {
  const v = body[field];
  if (v === null || v === undefined || v === '') return null;
  if (typeof v !== 'string') throw new ValidationError(`${field} must be text`);
  if (v.length > max) throw new ValidationError(`${field} is too long`);
  return v;
}

function bool(body: Body, field: string): boolean {
  const v = body[field] ?? false;
  if (typeof v !== 'boolean') throw new ValidationError(`${field} must be true or false`);
  return v;
}

function slug(value: string | null, field: string): string | null {
  if (value !== null && !SLUG_RE.test(value)) throw new ValidationError(`${field} may only contain lowercase letters, numbers and dashes`);
  return value;
}

/** Throws unless `value` is an absolute http(s) URL (or mailto: when allowed). */
export function checkUrl(value: string, field: string, allowMailto = false): string {
  let url: URL;
  try {
    url = new URL(value.trim());
  } catch {
    throw new ValidationError(`${field} must be a full URL (https://...)`);
  }
  const ok = url.protocol === 'https:' || url.protocol === 'http:' || (allowMailto && url.protocol === 'mailto:');
  if (!ok) throw new ValidationError(`${field} must start with https://${allowMailto ? ' or mailto:' : ''}`);
  return value.trim();
}

function optUrl(body: Body, field: string, allowMailto = false): string | null {
  const v = optStr(body, field, 2000);
  return v === null ? null : checkUrl(v, field, allowMailto);
}

/** Validates a JSON-encoded array field, checking each element's URL(s); returns it re-serialized. */
function jsonList<T>(body: Body, field: string, max: number, check: (item: Body) => T): string | null {
  const raw = optStr(body, field, 100_000);
  if (raw === null) return null;
  let list: unknown;
  try {
    list = JSON.parse(raw);
  } catch {
    throw new ValidationError(`${field} is malformed`);
  }
  if (!Array.isArray(list) || list.length > max) throw new ValidationError(`${field} is malformed`);
  return list.length ? JSON.stringify(list.map((item) => check(typeof item === 'string' ? { url: item } : (item as Body)))) : null;
}

export function parseEvent(body: Body): Omit<Event, 'id' | 'featuredPosition'> {
  const type = str(body, 'type', 20);
  if (type !== 'ag' && type !== 'community') throw new ValidationError('type must be ag or community');
  const month = str(body, 'month', 3).toUpperCase();
  if (!MONTHS.includes(month)) throw new ValidationError('month is invalid');
  const day = str(body, 'day', 2);
  const year = str(body, 'year', 4);
  if (!/^\d{1,2}$/.test(day) || !/^\d{4}$/.test(year)) throw new ValidationError('date is invalid');
  return {
    type, month, day, year,
    title: str(body, 'title', 200),
    venue: str(body, 'venue', 200),
    city: str(body, 'city', 200),
    desc: str(body, 'desc', 5000),
    artists: optStr(body, 'artists'),
    gallery: jsonList(body, 'gallery', 500, (item) => checkUrl(String(item.url ?? ''), 'gallery item')),
    thankyou: optStr(body, 'thankyou'),
    slug: slug(optStr(body, 'slug', 80), 'slug'),
    soundcloud: optUrl(body, 'soundcloud'),
    ticketUrl: optUrl(body, 'ticketUrl'),
    featured: bool(body, 'featured'),
  };
}

const PLATFORMS: EmbedPlatform[] = ['soundcloud', 'bandcamp', 'youtube'];

export function parseTraxxx(body: Body): Omit<TraxxxItem, 'id' | 'position' | 'featuredPosition'> {
  const platform = str(body, 'platform', 20) as EmbedPlatform;
  if (!PLATFORMS.includes(platform)) throw new ValidationError('platform is invalid');
  const date = str(body, 'date', 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new ValidationError('date is invalid');
  const sourceInput = str(body, 'sourceInput', 5000).trim();
  // Must be either an embed we can build from an allow-listed player host, or a plain http(s) link.
  if (!getEmbedSrc(platform, sourceInput)) checkUrl(sourceInput, 'URL or embed code');
  return {
    title: str(body, 'title', 200),
    type: str(body, 'type', 40),
    date,
    coverImage: optUrl(body, 'coverImage'),
    description: optStr(body, 'description'),
    slug: slug(optStr(body, 'slug', 80), 'slug'),
    platform,
    sourceInput,
    featured: bool(body, 'featured'),
  };
}

export function parseShopItem(body: Body): Omit<ShopItem, 'id' | 'position'> {
  return { icon: str(body, 'icon', 20), label: str(body, 'label', 100), price: str(body, 'price', 30) };
}

export function parseSquadMember(body: Body): Omit<SquadMember, 'id'> {
  return {
    slug: slug(str(body, 'slug', 80), 'slug') as string,
    name: str(body, 'name', 100),
    initials: str(body, 'initials', 5),
    role: str(body, 'role', 100),
    bio: str(body, 'bio', 5000),
    quote: str(body, 'quote', 500),
    bpm: optStr(body, 'bpm', 20),
    notableShows: optStr(body, 'notableShows'),
    alsoKnownAs: optStr(body, 'alsoKnownAs', 500),
    contact: optUrl(body, 'contact', true),
    links: jsonList(body, 'links', 50, (l) => ({ label: String(l.label ?? '').slice(0, 100), url: checkUrl(String(l.url ?? ''), 'link URL') })),
    gallery: jsonList(body, 'gallery', 100, (g) => ({ url: checkUrl(String(g.url ?? ''), 'gallery URL'), isMain: g.isMain === true, visible: g.visible !== false })),
    traxx: jsonList(body, 'traxx', 10, (t) => ({ url: checkUrl(String(t.url ?? ''), 'track URL'), type: String(t.type ?? '').slice(0, 20) })),
  };
}

export function parseMarqueeText(body: Body): string {
  return str(body, 'text', 200).trim();
}

export function parseOrderedIds(body: Body): number[] {
  const ids = body.orderedIds;
  if (!Array.isArray(ids) || ids.length > 1000) throw new ValidationError('orderedIds must be a list');
  return ids.map((id) => parseId(String(id)));
}

export function parseFeaturedRefs(body: Body): FeaturedRef[] {
  const list = body.ordered;
  if (!Array.isArray(list) || list.length > 1000) throw new ValidationError('ordered must be a list');
  return list.map((ref) => {
    const { kind, id } = (ref ?? {}) as Body;
    if (kind !== 'event' && kind !== 'traxxx') throw new ValidationError('ordered item kind is invalid');
    return { kind, id: parseId(String(id)) };
  });
}
