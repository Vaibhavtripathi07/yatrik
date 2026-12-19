import { readDb } from './store';
import { safeId } from './utils';
import type { TripPlan, TripPlanDay } from './types';

export interface TripPlannerInput {
  startingCity: string;
  destination: string;
  startDate: string;
  days: number;
  travellers: number;
  totalBudget: number;
  preferences: string[];
  userId?: string;
}

function buildSmartItinerary(
  input: TripPlannerInput,
  destName: string,
  places: string[],
  adventureTitles: string[],
  stayName: string,
  perDayCost: number
): TripPlanDay[] {
  const days = Math.max(1, Math.min(10, input.days));
  const prefs = input.preferences.join(', ') || 'sightseeing & local flavours';
  const result: TripPlanDay[] = [];

  for (let i = 1; i <= days; i++) {
    const placeA = places[(i - 1) % places.length] || `${destName} Heritage Quarter`;
    const placeB = places[i % places.length] || `${destName} Viewpoint`;
    const adv = adventureTitles[(i - 1) % Math.max(1, adventureTitles.length)];

    if (i === 1) {
      result.push({
        day: i,
        title: `Arrive in ${destName} & First Impressions`,
        morning: `Travel from ${input.startingCity} to ${destName}. Check in at ${stayName}, freshen up, and grab local chai or breakfast.`,
        afternoon: `Start gently at ${placeA}. Soak in the local rhythm, architecture, and photography viewpoints tailored to ${prefs}.`,
        evening: `Golden-hour stroll around the main promenade/bazaar followed by an authentic regional dinner.`,
        stayTip: `Rest early at ${stayName} to prepare for your main exploration days.`,
        estimatedDayCost: perDayCost,
      });
    } else if (i === days) {
      result.push({
        day: i,
        title: `Slow Morning, Souvenirs & Return Journey`,
        morning: `Catch a quiet sunrise breakfast and pick up regional crafts, tea, or local snacks.`,
        afternoon: `Last scenic halt at ${placeB} before checking out and heading toward your departure station/airport.`,
        evening: `Return journey to ${input.startingCity} with curated memories and photo stops.`,
        stayTip: `Confirm late-checkout or luggage drop with ${stayName} if you have an evening departure.`,
        estimatedDayCost: Math.round(perDayCost * 0.75),
      });
    } else if (i === 2 && adv) {
      result.push({
        day: i,
        title: `Thrills & Signature Highlights`,
        morning: `Head out early for your highlight experience: ${adv}.`,
        afternoon: `Refuel at a top-rated local cafe and continue exploring ${placeB}.`,
        evening: `Unwind with sunset views, live acoustic vibes, or a relaxed heritage walk.`,
        stayTip: `Book your activity slot a day prior during peak season for best weather.`,
        estimatedDayCost: Math.round(perDayCost * 1.15),
      });
    } else {
      result.push({
        day: i,
        title: `Hidden Corners & Local Culture — Day ${i}`,
        morning: `Beat the crowds with an early start to ${placeA} for crisp morning light and serene trails.`,
        afternoon: `Explore surrounding valleys, markets, or nearby viewpoint at ${placeB} with unhurried lunch.`,
        evening: `Try a regional tasting menu or stargazing session near your stay.`,
        stayTip: `Pack a light layer and refillable bottle; ask hosts for offbeat neighbourhood tips.`,
        estimatedDayCost: perDayCost,
      });
    }
  }

  return result;
}

async function tryExternalLLM(prompt: string): Promise<string | null> {
  // Optional Gemini API integration
  const geminiKey = process.env.GEMINI_API_KEY;
  if (geminiKey) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
          }),
        }
      );
      if (res.ok) {
        const json = (await res.json()) as {
          candidates?: { content?: { parts?: { text?: string }[] } }[];
        };
        const text = json.candidates?.[0]?.content?.parts?.[0]?.text;
        if (text) return text;
      }
    } catch {
      return null;
    }
  }

  // Optional OpenAI integration
  const openaiKey = process.env.OPENAI_API_KEY;
  if (openaiKey) {
    try {
      const res = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${openaiKey}`,
        },
        body: JSON.stringify({
          model: 'gpt-4o-mini',
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.7,
        }),
      });
      if (res.ok) {
        const json = (await res.json()) as {
          choices?: { message?: { content?: string } }[];
        };
        const text = json.choices?.[0]?.message?.content;
        if (text) return text;
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function generateTripPlan(input: TripPlannerInput): Promise<TripPlan> {
  const db = await readDb();
  const needle = input.destination.trim().toLowerCase();

  const matchedDest = db.destinations.find(
    (d) =>
      d.name.toLowerCase().includes(needle) ||
      d.slug.toLowerCase().includes(needle) ||
      d.state.toLowerCase().includes(needle) ||
      d.tags.some((t) => t.toLowerCase().includes(needle))
  );

  const destName = matchedDest?.name || input.destination.trim();
  const destSlug = matchedDest?.slug;

  const matchedAdventures = db.adventures
    .filter((a) => (destSlug ? a.destinationSlug === destSlug : a.location.toLowerCase().includes(needle)))
    .slice(0, 3);
  const adventuresToUse = matchedAdventures.length > 0 ? matchedAdventures : db.adventures.slice(0, 2);

  const matchedStays = db.accommodations
    .filter((s) => (destSlug ? s.destinationSlug === destSlug : s.location.toLowerCase().includes(needle)))
    .slice(0, 3);
  const staysToUse = matchedStays.length > 0 ? matchedStays : db.accommodations.slice(0, 2);

  const matchedVehicle = db.vehicles.find((v) =>
    destSlug ? v.destinationSlug === destSlug : v.location.toLowerCase().includes(needle)
  );

  const placesToVisit = matchedDest
    ? matchedDest.attractions.map((a) => a.name)
    : [`${destName} Old Town`, `${destName} Sunrise Point`, `${destName} Local Market`];

  const days = Math.max(1, Math.min(10, Number(input.days) || 3));
  const travellers = Math.max(1, Math.min(20, Number(input.travellers) || 2));
  const nights = Math.max(1, days - 1);

  const roomsNeeded = Math.ceil(travellers / 2);
  const avgStayRate = staysToUse[0]?.pricePerNight ?? 2400;
  const stayCost = avgStayRate * roomsNeeded * nights;

  const vehicleDaily = matchedVehicle?.pricePerDay ?? 999;
  const transportLocal = vehicleDaily * days;
  const intercityEstimate = Math.max(1500, travellers * 2200);
  const transportCost = transportLocal + intercityEstimate;

  const foodCost = travellers * days * 650;
  const activitiesCost =
    travellers * adventuresToUse.slice(0, 2).reduce((sum, a) => sum + a.price, 0);
  const miscCost = Math.round((stayCost + foodCost) * 0.12);
  const totalEstimated = stayCost + transportCost + foodCost + activitiesCost + miscCost;

  const perDayCost = Math.round(totalEstimated / days);

  // Try optional live AI summary enhancement when API key is provided
  const aiSummary = await tryExternalLLM(
    `Write a concise 2-sentence exciting travel itinerary overview in plain text for a ${days}-day trip from ${input.startingCity} to ${destName} for ${travellers} travellers with a budget of ₹${input.totalBudget} preferring ${input.preferences.join(', ')}. Do not use markdown.`
  );

  const summary =
    aiSummary?.trim() ||
    `A curated ${days}-day ${destName} journey starting from ${input.startingCity} for ${travellers} traveller${travellers > 1 ? 's' : ''}, balancing ${input.preferences.length ? input.preferences.join(', ') : 'iconic sights, hidden gems, and relaxed pacing'}${totalEstimated <= input.totalBudget ? ' comfortably within your budget.' : ' with smart stay & rental options to stay close to your target budget.'}`;

  const itinerary = buildSmartItinerary(
    input,
    destName,
    placesToVisit,
    adventuresToUse.map((a) => a.title),
    staysToUse[0]?.name || `${destName} Boutique Stay`,
    perDayCost
  );

  return {
    id: safeId('plan'),
    userId: input.userId,
    startingCity: input.startingCity,
    destination: destName,
    startDate: input.startDate,
    days,
    travellers,
    totalBudget: input.totalBudget,
    preferences: input.preferences,
    summary,
    source: aiSummary ? 'ai' : 'smart-engine',
    itinerary,
    placesToVisit,
    recommendedAdventures: adventuresToUse.map((a) => ({
      title: a.title,
      price: a.price,
      duration: a.duration,
      slug: a.slug,
    })),
    suggestedStays: staysToUse.map((s) => ({
      name: s.name,
      category: s.category,
      pricePerNight: s.pricePerNight,
      slug: s.slug,
    })),
    transportRecommendation: {
      toDestination:
        matchedDest?.howToReach ||
        `Express trains, overnight Volvo buses, or direct flights from ${input.startingCity} to ${destName}.`,
      localRental: matchedVehicle
        ? `${matchedVehicle.name} (${matchedVehicle.category}) — ₹${matchedVehicle.pricePerDay}/day`
        : `Automatic scooter or compact hatchback rental for effortless local sightseeing.`,
      estimatedCost: transportCost,
    },
    expenseBreakdown: {
      stay: stayCost,
      transport: transportCost,
      food: foodCost,
      activities: activitiesCost,
      misc: miscCost,
      total: totalEstimated,
      withinBudget: totalEstimated <= input.totalBudget,
    },
    createdAt: new Date().toISOString(),
  };
}
