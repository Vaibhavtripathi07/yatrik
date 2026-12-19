import { NextResponse } from 'next/server';
import { getSessionFromCookies, sanitizeUser } from '@/lib/auth';
import { readDb } from '@/lib/store';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }

  const db = await readDb();
  const confirmedBookings = db.bookings.filter((b) => b.bookingStatus === 'confirmed');
  const totalRevenue = confirmedBookings.reduce((sum, b) => sum + b.totalAmount, 0);

  const revenueByType = ['package', 'adventure', 'accommodation', 'vehicle'].map((type) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    revenue: confirmedBookings
      .filter((b) => b.itemType === type)
      .reduce((sum, b) => sum + b.totalAmount, 0),
    count: confirmedBookings.filter((b) => b.itemType === type).length,
  }));

  return NextResponse.json({
    stats: {
      totalUsers: db.users.length,
      totalBookings: db.bookings.length,
      confirmedBookings: confirmedBookings.length,
      totalRevenue,
      totalDestinations: db.destinations.length,
      totalAdventures: db.adventures.length,
      totalPackages: db.packages.length,
      totalStays: db.accommodations.length,
      totalVehicles: db.vehicles.length,
      totalReviews: db.reviews.length,
      openMessages: db.messages.filter((m) => m.status === 'new').length,
    },
    revenueByType,
    users: db.users.map(sanitizeUser),
    bookings: db.bookings,
    reviews: db.reviews,
    messages: db.messages,
    destinations: db.destinations,
    adventures: db.adventures,
    packages: db.packages,
    accommodations: db.accommodations,
    vehicles: db.vehicles,
  });
}
