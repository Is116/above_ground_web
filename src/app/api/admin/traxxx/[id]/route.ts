import { updateTraxxxItem, deleteTraxxxItem } from '@/lib/db';
import type { TraxxxItem } from '@/lib/db';

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const data = (await request.json()) as Omit<TraxxxItem, 'id' | 'position'>;
  const result = await updateTraxxxItem(Number(id), data);
  return Response.json(result);
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  await deleteTraxxxItem(Number(id));
  return Response.json({ ok: true });
}
