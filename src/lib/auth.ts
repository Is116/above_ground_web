// Admin session handling, shared by proxy.ts and the /api/admin route handlers.
// Uses Web Crypto so the same code runs in the proxy and in Node route handlers.

import { authenticator } from 'otplib';

export const COOKIE_NAME = 'admin_session';
const SESSION_TTL_SECONDS = 60 * 60 * 24;

const isProduction = process.env.NODE_ENV === 'production';
const COOKIE_ATTRS = `Path=/; HttpOnly; SameSite=Strict${isProduction ? '; Secure' : ''}`;

function config(): { secret: string; password: string } | null {
  const secret = process.env.AUTH_SECRET;
  const password = process.env.ADMIN_PASSWORD;
  return secret && password ? { secret, password } : null;
}

async function hmacHex(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, enc.encode(message));
  return Array.from(new Uint8Array(sig), (b) => b.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** Compares against ADMIN_PASSWORD without leaking timing (both sides are hashed to equal length first). */
export async function checkPassword(candidate: unknown): Promise<boolean> {
  const cfg = config();
  if (!cfg || typeof candidate !== 'string' || !candidate) return false;
  const [a, b] = await Promise.all([hmacHex(cfg.secret, `pw:${candidate}`), hmacHex(cfg.secret, `pw:${cfg.password}`)]);
  return constantTimeEqual(a, b);
}

/**
 * Second factor: a 6-digit TOTP code checked against either admin's own authenticator secret
 * (ADMIN_TOTP_SECRET_1 / ADMIN_TOTP_SECRET_2). Either one logging in is treated the same way -
 * there's no per-user identity, just two independent secrets sharing one login.
 */
export function checkTotp(candidate: unknown): boolean {
  if (typeof candidate !== 'string' || !/^\d{6}$/.test(candidate)) return false;
  const secrets = [process.env.ADMIN_TOTP_SECRET_1, process.env.ADMIN_TOTP_SECRET_2].filter(
    (s): s is string => !!s
  );
  return secrets.some((secret) => {
    try {
      return authenticator.verify({ token: candidate, secret });
    } catch {
      return false;
    }
  });
}

/** True once at least one ADMIN_TOTP_SECRET_* is configured, i.e. 2FA is actually turned on. */
export function totpEnabled(): boolean {
  return Boolean(process.env.ADMIN_TOTP_SECRET_1 || process.env.ADMIN_TOTP_SECRET_2);
}

/**
 * Token format: `<expiry unix seconds>.<HMAC(secret, expiry + password)>`.
 * Expires server-side, and changing ADMIN_PASSWORD or AUTH_SECRET invalidates every session.
 */
export async function createSessionToken(): Promise<string> {
  const cfg = config();
  if (!cfg) throw new Error('AUTH_SECRET and ADMIN_PASSWORD are required');
  const exp = Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS;
  return `${exp}.${await hmacHex(cfg.secret, `session:${exp}:${cfg.password}`)}`;
}

export async function verifySessionToken(token: string | undefined | null): Promise<boolean> {
  const cfg = config();
  if (!cfg || !token) return false;
  const match = /^(\d{1,12})\.([0-9a-f]{64})$/.exec(token);
  if (!match) return false;
  const exp = Number(match[1]);
  const now = Math.floor(Date.now() / 1000);
  if (exp <= now || exp > now + SESSION_TTL_SECONDS) return false;
  return constantTimeEqual(match[2], await hmacHex(cfg.secret, `session:${exp}:${cfg.password}`));
}

export function sessionCookie(token: string): string {
  return `${COOKIE_NAME}=${token}; ${COOKIE_ATTRS}; Max-Age=${SESSION_TTL_SECONDS}`;
}

export function clearedSessionCookie(): string {
  return `${COOKIE_NAME}=; ${COOKIE_ATTRS}; Max-Age=0`;
}

export function readSessionCookie(cookieHeader: string | null): string | null {
  const match = cookieHeader?.match(new RegExp(`(?:^|;\\s*)${COOKIE_NAME}=([^;]*)`));
  return match?.[1] ?? null;
}

/**
 * Rejects cross-site state-changing requests. Browsers send Origin on POST/PUT/DELETE;
 * when present it must match the host the request was sent to.
 */
export function isSameOrigin(request: Request): boolean {
  if (request.method === 'GET' || request.method === 'HEAD') return true;
  const origin = request.headers.get('origin');
  if (!origin) return true;
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  try {
    return new URL(origin).host === host;
  } catch {
    return false;
  }
}

/** Returns an error Response if the request isn't from a signed-in admin on this site, otherwise null. */
export async function requireAdmin(request: Request): Promise<Response | null> {
  if (!isSameOrigin(request)) return Response.json({ error: 'Forbidden' }, { status: 403 });
  if (!(await verifySessionToken(readSessionCookie(request.headers.get('cookie'))))) {
    return Response.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}
