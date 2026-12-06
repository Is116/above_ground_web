import { reorderShopItems } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseOrderedIds, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request) => {
  await reorderShopItems(parseOrderedIds(await readJsonObject(request)));
  return Response.json({ ok: true });
});
