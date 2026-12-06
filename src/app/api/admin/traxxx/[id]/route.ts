import { updateTraxxxItem, deleteTraxxxItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseId, parseTraxxx, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = parseId((await params).id);
  return Response.json(await updateTraxxxItem(id, parseTraxxx(await readJsonObject(request))));
});

export const DELETE = adminRoute(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await deleteTraxxxItem(parseId((await params).id));
  return Response.json({ ok: true });
});
