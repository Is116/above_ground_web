import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { COOKIE_NAME, isSameOrigin, verifySessionToken } from '@/lib/auth';

// First line of defence for /admin pages and /api/admin routes. Every /api/admin handler also
// checks the session itself (requireAdmin), so a proxy bypass alone can't reach the data.
export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicPaths = ['/admin/login', '/api/admin/login', '/api/admin/logout'];
  if (publicPaths.some((p) => pathname === p || pathname.startsWith(p + '/'))) {
    return NextResponse.next();
  }

  if (pathname.startsWith('/api/admin/') && !isSameOrigin(request)) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  if (!(await verifySessionToken(request.cookies.get(COOKIE_NAME)?.value))) {
    if (pathname.startsWith('/api/admin/')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    return NextResponse.redirect(new URL('/admin/login', request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/:path*', '/api/admin/:path*'],
};
