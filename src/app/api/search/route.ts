import { NextResponse } from 'next/server';
import { readDb } from '@/lib/store';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get('q') || '').trim().toLowerCase();
  const db = await readDb();

  if (!q) {
    return NextResponse.json({
      destinations: db.destinations.slice(0, 6),
      adventures: db.adventures.slice(0, 4),
      packages: db.packages.slice(0, 4),
      accommodations: db.accommodations.slice(0, 4),
      vehicles: db.vehicles.slice(0, 4),
    });
  }

  return NextResponse.json({
    destinations: db.destinations.filter(
      (d) =>
        d.name.toLowerCase().includes(q) ||
        d.state.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q)
    ),
    adventures: db.adventures.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.location.toLowerCase().includes(q)
    ),
    packages: db.packages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.destinationName.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
    ),
    accommodations: db.accommodations.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.location.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
    ),
    vehicles: db.vehicles.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q) ||
        v.location.toLowerCase().includes(q)
    ),
  });
}
