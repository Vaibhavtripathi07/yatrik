import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { verifyRazorpaySignature } from '@/lib/razorpay';
import { mutateDb, syncCollectionToMongo } from '@/lib/store';

const VerifySchema = z.object({
  bookingId: z.string().min(1),
  orderId: z.string().min(1),
  paymentId: z.string().min(1),
  signature: z.string().optional(),
  simulateFail: z.boolean().optional(),
});

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  try {
    const parsed = VerifySchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid verification payload.' }, { status: 400 });
    }

    const { bookingId, orderId, paymentId, signature, simulateFail } = parsed.data;

    const result = await mutateDb((db) => {
      const booking = db.bookings.find((b) => b.id === bookingId);
      if (!booking) return { error: 'Booking not found.' as const, status: 404 as const };
      if (booking.userId !== session.userId && session.role !== 'admin') {
        return { error: 'Unauthorized booking access.' as const, status: 403 as const };
      }
      if (booking.paymentOrderId !== orderId) {
        return { error: 'Order ID mismatch.' as const, status: 400 as const };
      }

      if (simulateFail) {
        booking.paymentStatus = 'failed';
        booking.bookingStatus = 'pending';
        return { error: 'Payment declined in test mode. Booking remains unconfirmed.' as const, status: 402 as const };
      }

      if (booking.paymentMode === 'razorpay_live_test') {
        if (!signature || !verifyRazorpaySignature({ orderId, paymentId, signature })) {
          booking.paymentStatus = 'failed';
          return { error: 'Razorpay HMAC signature verification failed.' as const, status: 400 as const };
        }
      }

      booking.paymentId = paymentId;
      booking.paymentStatus = 'verified';
      booking.bookingStatus = 'confirmed';
      return { booking };
    });

    if ('error' in result) {
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    await syncCollectionToMongo(
      'bookings',
      'upsert',
      result.booking as unknown as { id: string } & Record<string, unknown>
    );

    return NextResponse.json({
      verified: true,
      booking: result.booking,
    });
  } catch (err) {
    console.error('[BOOKING VERIFY]', err);
    return NextResponse.json({ error: 'Payment verification error.' }, { status: 500 });
  }
}
