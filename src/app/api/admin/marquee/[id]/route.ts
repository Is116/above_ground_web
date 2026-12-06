import { updateMarqueeItem, deleteMarqueeItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseId, parseMarqueeText, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = parseId((await params).id);
  return Response.json(await updateMarqueeItem(id, parseMarqueeText(await readJsonObject(request))));
});

export const DELETE = adminRoute(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await deleteMarqueeItem(parseId((await params).id));
  return Response.json({ ok: true });
});
