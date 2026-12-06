import { requireAdmin } from '@/lib/auth';
import { ValidationError } from '@/lib/validate';

/**
 * Wraps an /api/admin route handler: checks the admin session itself (independently of proxy.ts),
 * and maps validation / missing-record errors to 400 / 404 instead of a 500.
 */
export function adminRoute<Ctx>(handler: (request: Request, ctx: Ctx) => Promise<Response>) {
  return async (request: Request, ctx: Ctx): Promise<Response> => {
    const denied = await requireAdmin(request);
    if (denied) return denied;
    try {
      return await handler(request, ctx);
    } catch (e) {
      if (e instanceof ValidationError) return Response.json({ error: e.message }, { status: 400 });
      const code = (e as { code?: string })?.code;
      if (code === 'P2025') return Response.json({ error: 'Not found' }, { status: 404 });
      if (code === 'P2002') return Response.json({ error: 'That slug is already taken' }, { status: 409 });
      throw e;
    }
  };
}
