import { updateShopItem, deleteShopItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseId, parseShopItem, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = parseId((await params).id);
  return Response.json(await updateShopItem(id, parseShopItem(await readJsonObject(request))));
});

export const DELETE = adminRoute(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await deleteShopItem(parseId((await params).id));
  return Response.json({ ok: true });
});
