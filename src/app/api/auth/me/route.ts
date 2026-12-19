import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies, sanitizeUser } from '@/lib/auth';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ user: null });
  }
  const db = await readDb();
  const user = db.users.find((u) => u.id === session.userId);
  if (!user) {
    return NextResponse.json({ user: null });
  }
  return NextResponse.json({ user: sanitizeUser(user) });
}

const ProfileUpdateSchema = z.object({
  name: z.string().min(2).max(80).optional(),
  phone: z.string().max(25).optional(),
  city: z.string().max(60).optional(),
  bio: z.string().max(240).optional(),
});

export async function PATCH(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const body = await req.json();
  const parsed = ProfileUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid profile details.' }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const user = db.users.find((u) => u.id === session.userId);
    if (!user) return null;
    if (parsed.data.name) user.name = parsed.data.name.trim();
    if (parsed.data.phone !== undefined) user.phone = parsed.data.phone.trim();
    if (parsed.data.city !== undefined) user.city = parsed.data.city.trim();
    if (parsed.data.bio !== undefined) user.bio = parsed.data.bio.trim();
    return user;
  });

  if (!updated) {
    return NextResponse.json({ error: 'User not found' }, { status: 404 });
  }
  await syncCollectionToMongo('users', 'upsert', updated as unknown as { id: string } & Record<string, unknown>);
  return NextResponse.json({ user: sanitizeUser(updated) });
}
