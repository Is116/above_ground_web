import { reorderShopItems } from '@/lib/db';

export async function PUT(request: Request) {
  const { orderedIds } = (await request.json()) as { orderedIds: number[] };
  await reorderShopItems(orderedIds);
  return Response.json({ ok: true });
}
