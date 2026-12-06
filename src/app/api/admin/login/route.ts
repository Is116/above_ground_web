import { checkPassword, createSessionToken, sessionCookie } from '@/lib/auth';

// Best-effort brute-force throttle: failed attempts per client IP, kept in this server instance's memory.
const MAX_FAILURES = 10;
const WINDOW_MS = 15 * 60 * 1000;
const failures = new Map<string, { count: number; resetAt: number }>();

function clientIp(request: Request): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0].trim() || request.headers.get('x-real-ip') || 'unknown';
}

export async function POST(request: Request) {
  const ip = clientIp(request);
  const now = Date.now();
  const entry = failures.get(ip);
  if (entry && entry.resetAt > now && entry.count >= MAX_FAILURES) {
    const retryAfter = Math.ceil((entry.resetAt - now) / 1000);
    return Response.json({ error: 'Too many attempts. Try again later.' }, { status: 429, headers: { 'Retry-After': String(retryAfter) } });
  }

  const body = await request.json().catch(() => null);
  const password = (body as { password?: unknown } | null)?.password;

  if (!(await checkPassword(password))) {
    const current = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + WINDOW_MS };
    current.count++;
    failures.set(ip, current);
    return Response.json({ error: 'Invalid password' }, { status: 401 });
  }

  failures.delete(ip);
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': sessionCookie(await createSessionToken()) } });
}
