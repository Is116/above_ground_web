import { createSquadMember } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseSquadMember, readJsonObject } from '@/lib/validate';

export const POST = adminRoute(async (request: Request) => {
  return Response.json(await createSquadMember(parseSquadMember(await readJsonObject(request))));
});
