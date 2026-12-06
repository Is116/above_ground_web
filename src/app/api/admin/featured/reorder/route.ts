import { reorderFeaturedItems } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseFeaturedRefs, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request) => {
  await reorderFeaturedItems(parseFeaturedRefs(await readJsonObject(request)));
  return Response.json({ ok: true });
});
