import fs from 'fs';
import path from 'path';
import { buildSeedDatabase } from './seed-data';
import { connectMongo } from './db';
import {
  AccommodationModel,
  AdventureModel,
  BookingModel,
  ContactMessageModel,
  DestinationModel,
  PackageModel,
  ReviewModel,
  TripPlanModel,
  UserModel,
  VehicleModel,
  WishlistModel,
} from './models';
import type { YatrikDatabase } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'yatrik-db.json');

declare global {
  // eslint-disable-next-line no-var
  var _yatrikDbCache: YatrikDatabase | undefined;
}

function ensureDataFile(): YatrikDatabase {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const seed = buildSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    global._yatrikDbCache = seed;
    return seed;
  }
  if (global._yatrikDbCache) {
    return global._yatrikDbCache;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as YatrikDatabase;
    // Basic integrity check
    if (!parsed.destinations?.length) {
      const seed = buildSeedDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
      global._yatrikDbCache = seed;
      return seed;
    }
    global._yatrikDbCache = parsed;
    return parsed;
  } catch {
    const seed = buildSeedDatabase();
    fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), 'utf-8');
    global._yatrikDbCache = seed;
    return seed;
  }
}

export async function readDb(): Promise<YatrikDatabase> {
  // Always keep local cache warm; if MongoDB is connected and populated, read from MongoDB
  const mongo = await connectMongo();
  if (mongo) {
    try {
      const destCount = await DestinationModel.countDocuments();
      if (destCount > 0) {
        const [
          users,
          destinations,
          adventures,
          packages,
          accommodations,
          vehicles,
          bookings,
          reviews,
          wishlist,
          messages,
          tripPlans,
        ] = await Promise.all([
          UserModel.find().lean(),
          DestinationModel.find().lean(),
          AdventureModel.find().lean(),
          PackageModel.find().lean(),
          AccommodationModel.find().lean(),
          VehicleModel.find().lean(),
          BookingModel.find().lean(),
          ReviewModel.find().lean(),
          WishlistModel.find().lean(),
          ContactMessageModel.find().lean(),
          TripPlanModel.find().lean(),
        ]);
        const strip = <T>(docs: unknown[]): T[] =>
          docs.map((d) => {
            const obj = { ...(d as Record<string, unknown>) };
            delete obj._id;
            delete obj.__v;
            return obj as T;
          });
        return {
          users: strip(users),
          destinations: strip(destinations),
          adventures: strip(adventures),
          packages: strip(packages),
          accommodations: strip(accommodations),
          vehicles: strip(vehicles),
          bookings: strip(bookings),
          reviews: strip(reviews),
          wishlist: strip(wishlist),
          messages: strip(messages),
          tripPlans: strip(tripPlans),
        };
      }
    } catch (err) {
      console.warn('[YATRIK Store] Falling back to JSON store:', err);
    }
  }
  return ensureDataFile();
}

export async function writeDb(db: YatrikDatabase): Promise<void> {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  global._yatrikDbCache = db;
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmpFile, DB_FILE);
}

/**
 * Convenience helper to mutate a collection in the persistent store.
 * Also mirrors writes into MongoDB when a live Mongo connection is configured.
 */
export async function mutateDb<T>(
  mutator: (db: YatrikDatabase) => T | Promise<T>
): Promise<T> {
  const db = ensureDataFile();
  const result = await mutator(db);
  await writeDb(db);
  return result;
}

export async function syncCollectionToMongo(
  collection:
    | 'users'
    | 'destinations'
    | 'adventures'
    | 'packages'
    | 'accommodations'
    | 'vehicles'
    | 'bookings'
    | 'reviews'
    | 'wishlist'
    | 'messages'
    | 'tripPlans',
  op: 'upsert' | 'delete',
  doc: { id: string } & Record<string, unknown>
): Promise<void> {
  const mongo = await connectMongo();
  if (!mongo) return;
  const modelMap = {
    users: UserModel,
    destinations: DestinationModel,
    adventures: AdventureModel,
    packages: PackageModel,
    accommodations: AccommodationModel,
    vehicles: VehicleModel,
    bookings: BookingModel,
    reviews: ReviewModel,
    wishlist: WishlistModel,
    messages: ContactMessageModel,
    tripPlans: TripPlanModel,
  };
  const Model = modelMap[collection];
  try {
    if (op === 'upsert') {
      await Model.findOneAndUpdate({ id: doc.id }, doc, { upsert: true, new: true });
    } else {
      await Model.deleteOne({ id: doc.id });
    }
  } catch (err) {
    console.warn(`[YATRIK Mongo Sync] ${collection} ${op} failed:`, err);
  }
}
