import { createMarqueeItem } from '@/lib/db';
import { adminRoute } from '@/lib/adminRoute';
import { parseMarqueeText, readJsonObject } from '@/lib/validate';

export const POST = adminRoute(async (request: Request) => {
  return Response.json(await createMarqueeItem(parseMarqueeText(await readJsonObject(request))));
});
