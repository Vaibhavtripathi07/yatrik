import { NextResponse } from 'next/server';
import { getSessionFromCookies } from '@/lib/auth';
import { readDb } from '@/lib/store';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  const db = await readDb();
  const bookings =
    session.role === 'admin'
      ? [...db.bookings]
      : db.bookings.filter((b) => b.userId === session.userId);
  bookings.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return NextResponse.json({ bookings });
}
