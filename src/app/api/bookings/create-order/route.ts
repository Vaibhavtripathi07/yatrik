import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { createRazorpayOrder } from '@/lib/razorpay';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';
import { calculateTaxes, daysBetween, generateBookingCode, safeId } from '@/lib/utils';
import type { Booking, BookingAddon } from '@/lib/types';

const CreateOrderSchema = z.object({
  itemType: z.enum(['package', 'adventure', 'accommodation', 'vehicle']),
  itemId: z.string().min(1),
  startDate: z.string().min(4),
  endDate: z.string().min(4),
  travellers: z.number().int().min(1).max(20),
  units: z.number().int().min(1).max(10).default(1),
  userName: z.string().min(2).max(100),
  userEmail: z.string().email(),
  userPhone: z.string().min(7).max(20),
  specialRequests: z.string().max(400).optional(),
  addons: z
    .array(
      z.object({
        type: z.enum(['accommodation', 'vehicle', 'adventure']),
        itemId: z.string(),
        units: z.number().int().min(1).max(5).default(1),
      })
    )
    .optional(),
});

export async function POST(req: Request) {
  const session = await getSessionFromCookies();
  if (!session) {
    return NextResponse.json({ error: 'Please sign in before creating a booking.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid booking request' },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const db = await readDb();

    // Server-side authoritative pricing lookup (never trust client prices)
    let itemTitle = '';
    let itemSlug = '';
    let itemImage = '';
    let location = '';
    let unitPrice = 0;

    if (input.itemType === 'package') {
      const p = db.packages.find((x) => x.id === input.itemId || x.slug === input.itemId);
      if (!p || !p.available) return NextResponse.json({ error: 'Package unavailable.' }, { status: 404 });
      itemTitle = p.title;
      itemSlug = p.slug;
      itemImage = p.image;
      location = `${p.destinationName}, ${p.state}`;
      unitPrice = p.price;
    } else if (input.itemType === 'adventure') {
      const a = db.adventures.find((x) => x.id === input.itemId || x.slug === input.itemId);
      if (!a || !a.available || a.availableSlots < input.travellers) {
        return NextResponse.json({ error: 'Selected adventure slots are unavailable.' }, { status: 409 });
      }
      itemTitle = a.title;
      itemSlug = a.slug;
      itemImage = a.image;
      location = a.location;
      unitPrice = a.price;
    } else if (input.itemType === 'accommodation') {
      const s = db.accommodations.find((x) => x.id === input.itemId || x.slug === input.itemId);
      if (!s || !s.available || s.availableRooms < input.units) {
        return NextResponse.json({ error: 'Requested rooms are unavailable.' }, { status: 409 });
      }
      itemTitle = s.name;
      itemSlug = s.slug;
      itemImage = s.image;
      location = s.location;
      unitPrice = s.pricePerNight;
    } else {
      const v = db.vehicles.find((x) => x.id === input.itemId || x.slug === input.itemId);
      if (!v || !v.available || v.availableUnits < input.units) {
        return NextResponse.json({ error: 'Vehicle is currently unavailable.' }, { status: 409 });
      }
      itemTitle = v.name;
      itemSlug = v.slug;
      itemImage = v.image;
      location = v.location;
      unitPrice = v.pricePerDay;
    }

    const durationDays = daysBetween(input.startDate, input.endDate);
    const baseAmount =
      input.itemType === 'package' || input.itemType === 'adventure'
        ? unitPrice * input.travellers
        : unitPrice * durationDays * input.units;

    const resolvedAddons: BookingAddon[] = [];
    let addonTotal = 0;
    for (const reqAddon of input.addons || []) {
      if (reqAddon.type === 'accommodation') {
        const s = db.accommodations.find((x) => x.id === reqAddon.itemId);
        if (s) {
          const linePrice = s.pricePerNight * Math.max(1, durationDays) * reqAddon.units;
          resolvedAddons.push({ type: 'accommodation', itemId: s.id, title: s.name, price: linePrice, units: reqAddon.units });
          addonTotal += linePrice;
        }
      } else if (reqAddon.type === 'vehicle') {
        const v = db.vehicles.find((x) => x.id === reqAddon.itemId);
        if (v) {
          const linePrice = v.pricePerDay * Math.max(1, durationDays) * reqAddon.units;
          resolvedAddons.push({ type: 'vehicle', itemId: v.id, title: v.name, price: linePrice, units: reqAddon.units });
          addonTotal += linePrice;
        }
      } else if (reqAddon.type === 'adventure') {
        const a = db.adventures.find((x) => x.id === reqAddon.itemId);
        if (a) {
          const linePrice = a.price * input.travellers;
          resolvedAddons.push({ type: 'adventure', itemId: a.id, title: a.title, price: linePrice, units: input.travellers });
          addonTotal += linePrice;
        }
      }
    }

    const subtotal = baseAmount + addonTotal;
    const taxes = calculateTaxes(subtotal);
    const totalAmount = subtotal + taxes;
    const bookingCode = generateBookingCode();

    const order = await createRazorpayOrder(totalAmount, bookingCode);

    const booking: Booking = {
      id: safeId('bkg'),
      bookingCode,
      userId: session.userId,
      userName: input.userName.trim(),
      userEmail: input.userEmail.trim().toLowerCase(),
      userPhone: input.userPhone.trim(),
      itemType: input.itemType,
      itemId: input.itemId,
      itemSlug,
      itemTitle,
      itemImage,
      location,
      startDate: input.startDate,
      endDate: input.endDate,
      travellers: input.travellers,
      units: input.units,
      baseAmount,
      addons: resolvedAddons,
      taxes,
      totalAmount,
      currency: 'INR',
      paymentMode: order.mode,
      paymentOrderId: order.orderId,
      paymentStatus: 'pending',
      bookingStatus: 'pending',
      specialRequests: input.specialRequests?.trim(),
      createdAt: new Date().toISOString(),
    };

    await mutateDb((store) => {
      store.bookings.unshift(booking);
    });
    await syncCollectionToMongo('bookings', 'upsert', booking as unknown as { id: string } & Record<string, unknown>);

    return NextResponse.json({
      booking,
      order,
    }, { status: 201 });
  } catch (err) {
    console.error('[BOOKING CREATE ORDER]', err);
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Unable to create booking order.' },
      { status: 500 }
    );
  }
}
