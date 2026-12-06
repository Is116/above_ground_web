import { updateSquadMember, deleteSquadMember } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseId, parseSquadMember, readJsonObject } from '@/lib/validate';

export const PUT = adminRoute(async (request: Request, { params }: { params: Promise<{ id: string }> }) => {
  const id = parseId((await params).id);
  return Response.json(await updateSquadMember(id, parseSquadMember(await readJsonObject(request))));
});

export const DELETE = adminRoute(async (_request: Request, { params }: { params: Promise<{ id: string }> }) => {
  await deleteSquadMember(parseId((await params).id));
  return Response.json({ ok: true });
});
