import { createTraxxxItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseTraxxx, readJsonObject } from '@/lib/validate';

export const POST = adminRoute(async (request: Request) => {
  return Response.json(await createTraxxxItem(parseTraxxx(await readJsonObject(request))));
});
