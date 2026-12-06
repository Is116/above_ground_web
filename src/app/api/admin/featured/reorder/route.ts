import { reorderFeaturedItems } from '@/lib/db';
import type { FeaturedRef } from '@/lib/db';

export async function PUT(request: Request) {
  const { ordered } = (await request.json()) as { ordered: FeaturedRef[] };
  await reorderFeaturedItems(ordered);
  return Response.json({ ok: true });
}
