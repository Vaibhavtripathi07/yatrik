/**
 * Optional MongoDB seed script.
 * Usage: MONGODB_URI="mongodb://127.0.0.1:27017/yatrik" pnpm seed
 */
import mongoose from 'mongoose';
import { buildSeedDatabase } from '../src/lib/seed-data';
import {
  AccommodationModel,
  AdventureModel,
  BookingModel,
  ContactMessageModel,
  DestinationModel,
  PackageModel,
  ReviewModel,
  UserModel,
  VehicleModel,
  WishlistModel,
} from '../src/lib/models';

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error('Please set MONGODB_URI before running seed script.');
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log('Connected to MongoDB:', uri);

  const seed = buildSeedDatabase();
  const tasks: [string, mongoose.Model<unknown>, { id: string }[]][] = [
    ['users', UserModel, seed.users],
    ['destinations', DestinationModel, seed.destinations],
    ['adventures', AdventureModel, seed.adventures],
    ['packages', PackageModel, seed.packages],
    ['accommodations', AccommodationModel, seed.accommodations],
    ['vehicles', VehicleModel, seed.vehicles],
    ['bookings', BookingModel, seed.bookings],
    ['reviews', ReviewModel, seed.reviews],
    ['wishlist', WishlistModel, seed.wishlist],
    ['messages', ContactMessageModel, seed.messages],
  ];

  for (const [label, Model, items] of tasks) {
    for (const item of items) {
      await Model.findOneAndUpdate({ id: item.id }, item, { upsert: true });
    }
    console.log(`Seeded ${items.length} ${label}`);
  }

  await mongoose.disconnect();
  console.log('Done seeding YATRIK MongoDB database.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
