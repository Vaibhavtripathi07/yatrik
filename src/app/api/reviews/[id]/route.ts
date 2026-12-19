import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { mutateDb, syncCollectionToMongo } from '@/lib/store';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  const removed = await mutateDb((db) => {
    const idx = db.reviews.findIndex((r) => r.id === params.id);
    if (idx === -1) return null;
    const [item] = db.reviews.splice(idx, 1);
    return item;
  });
  if (!removed) return NextResponse.json({ error: 'Review not found.' }, { status: 404 });
  await syncCollectionToMongo('reviews', 'delete', removed as unknown as { id: string } & Record<string, unknown>);
  return NextResponse.json({ success: true });
}
