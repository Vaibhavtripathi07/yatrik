import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';
import { safeId } from '@/lib/utils';
import type { WishlistItem } from '@/lib/types';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ items: [] });
  }
  const db = await readDb();
  const items = db.wishlist.filter((w) => w.userId === session.userId);
  return NextResponse.json({ items });
}

const ToggleSchema = z.object({
  itemType: z.enum(['destination', 'adventure', 'package', 'accommodation', 'vehicle']),
  itemId: z.string().min(1),
  itemSlug: z.string().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  image: z.string().min(1),
  price: z.number().optional(),
  rating: z.number().default(4.8),
});

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required' }, { status: 401 });
  }

  const parsed = ToggleSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid wishlist item' }, { status: 400 });
  }

  const input = parsed.data;
  const result = await mutateDb((db) => {
    const existingIdx = db.wishlist.findIndex(
      (w) => w.userId === session.userId && w.itemType === input.itemType && w.itemId === input.itemId
    );
    if (existingIdx !== -1) {
      const [removed] = db.wishlist.splice(existingIdx, 1);
      return { saved: false, item: removed };
    }
    const newItem: WishlistItem = {
      id: safeId('wsh'),
      userId: session.userId,
      ...input,
      createdAt: new Date().toISOString(),
    };
    db.wishlist.unshift(newItem);
    return { saved: true, item: newItem };
  });

  await syncCollectionToMongo(
    'wishlist',
    result.saved ? 'upsert' : 'delete',
    result.item as unknown as { id: string } & Record<string, unknown>
  );

  return NextResponse.json(result);
}
