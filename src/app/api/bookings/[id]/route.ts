import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { mutateDb, syncCollectionToMongo } from '@/lib/store';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const Schema = z.object({
    bookingStatus: z.enum(['pending', 'confirmed', 'cancelled']),
  });
  const parsed = Schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
  }

  const updated = await mutateDb((db) => {
    const booking = db.bookings.find((b) => b.id === params.id);
    if (!booking) return { error: 'not_found' as const };
    if (session.role !== 'admin' && booking.userId !== session.userId) {
      return { error: 'forbidden' as const };
    }
    if (session.role !== 'admin' && parsed.data.bookingStatus !== 'cancelled') {
      return { error: 'forbidden' as const };
    }
    booking.bookingStatus = parsed.data.bookingStatus;
    return { booking };
  });

  if ('error' in updated) {
    return NextResponse.json(
      { error: updated.error === 'not_found' ? 'Booking not found' : 'Forbidden' },
      { status: updated.error === 'not_found' ? 404 : 403 }
    );
  }
  await syncCollectionToMongo(
    'bookings',
    'upsert',
    updated.booking as unknown as { id: string } & Record<string, unknown>
  );
  return NextResponse.json({ booking: updated.booking });
}
