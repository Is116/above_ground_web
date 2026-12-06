import { createShopItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseShopItem, readJsonObject } from '@/lib/validate';

export const POST = adminRoute(async (request: Request) => {
  return Response.json(await createShopItem(parseShopItem(await readJsonObject(request))));
});
