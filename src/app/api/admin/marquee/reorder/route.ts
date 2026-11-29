import { reorderMarqueeItems } from '@/lib/db';

export async function PUT(request: Request) {
  const { orderedIds } = (await request.json()) as { orderedIds: number[] };
  await reorderMarqueeItems(orderedIds);
  return Response.json({ ok: true });
}
