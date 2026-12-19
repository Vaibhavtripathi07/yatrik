import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';
import { safeId } from '@/lib/utils';
import type { Review } from '@/lib/types';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const itemType = searchParams.get('itemType');
  const itemId = searchParams.get('itemId');
  const db = await readDb();

  let reviews = [...db.reviews];
  if (itemType) reviews = reviews.filter((r) => r.itemType === itemType);
  if (itemId) reviews = reviews.filter((r) => r.itemId === itemId);
  reviews.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return NextResponse.json({ reviews });
}

const CreateReviewSchema = z.object({
  itemType: z.enum(['destination', 'adventure', 'package', 'accommodation', 'vehicle']),
  itemId: z.string().min(1),
  itemTitle: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  comment: z.string().min(10).max(1000),
});

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Sign in required to submit reviews.' }, { status: 401 });
  }

  const parsed = CreateReviewSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid review' }, { status: 400 });
  }

  const db = await readDb();
  const user = db.users.find((u) => u.id === session.userId);

  const review: Review = {
    id: safeId('rev'),
    userId: session.userId,
    userName: user?.name || session.name,
    userCity: user?.city || 'India',
    ...parsed.data,
    createdAt: new Date().toISOString(),
  };

  await mutateDb((store) => {
    store.reviews.unshift(review);
  });
  await syncCollectionToMongo('reviews', 'upsert', review as unknown as { id: string } & Record<string, unknown>);
  return NextResponse.json({ review }, { status: 201 });
}
