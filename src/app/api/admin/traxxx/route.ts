import { createTraxxxItem } from '@/lib/db';
import type { TraxxxItem } from '@/lib/db';

export async function POST(request: Request) {
  const data = (await request.json()) as Omit<TraxxxItem, 'id' | 'position'>;
  const item = await createTraxxxItem(data);
  return Response.json(item);
}
