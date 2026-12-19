import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { generateTripPlan } from '@/lib/trip-planner';
import { mutateDb, syncCollectionToMongo } from '@/lib/store';

const PlannerSchema = z.object({
  startingCity: z.string().min(2).max(80),
  destination: z.string().min(2).max(80),
  startDate: z.string().min(4),
  days: z.number().int().min(1).max(10),
  travellers: z.number().int().min(1).max(20),
  totalBudget: z.number().min(2000).max(1000000),
  preferences: z.array(z.string()).default([]),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = PlannerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Please check your trip inputs.' },
        { status: 400 }
      );
    }
    const session = await getSessionFromCookies();
    const plan = await generateTripPlan({
      ...parsed.data,
      userId: session?.userId,
    });

    await mutateDb((db) => {
      db.tripPlans.unshift(plan);
      if (db.tripPlans.length > 50) db.tripPlans.pop();
    });
    await syncCollectionToMongo('tripPlans', 'upsert', plan as unknown as { id: string } & Record<string, unknown>);

    return NextResponse.json({ plan }, { status: 201 });
  } catch (err) {
    console.error('[TRIP PLANNER]', err);
    return NextResponse.json({ error: 'Unable to generate itinerary.' }, { status: 500 });
  }
}
