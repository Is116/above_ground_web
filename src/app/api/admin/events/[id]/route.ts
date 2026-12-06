import { updateEvent, deleteEvent } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseEvent, parseId, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = parseId((await params).id);
  return Response.json(await updateEvent(id, parseEvent(await readJsonObject(request))));
});

export const DELETE = adminRoute(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await deleteEvent(parseId((await params).id));
  return Response.json({ ok: true });
});
