import mongoose from 'mongoose';

const MONGODB_URI = process.env.MONGODB_URI;

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  failed: boolean;
}

declare global {
  // eslint-disable-next-line no-var
  var _yatrikMongoose: MongooseCache | undefined;
}

const cached: MongooseCache = global._yatrikMongoose ?? {
  conn: null,
  promise: null,
  failed: false,
};

global._yatrikMongoose = cached;

export function isMongoConfigured(): boolean {
  return Boolean(MONGODB_URI && MONGODB_URI.trim().length > 0);
}

export async function connectMongo(): Promise<typeof mongoose | null> {
  if (!isMongoConfigured() || !MONGODB_URI) return null;
  if (cached.conn) return cached.conn;
  if (cached.failed) return null;

  try {
    if (!cached.promise) {
      cached.promise = mongoose.connect(MONGODB_URI, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 3000,
      });
    }
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.failed = true;
    cached.promise = null;
    console.warn(
      '[YATRIK DB] MongoDB connection unavailable, using persistent local JSON store:',
      err instanceof Error ? err.message : err
    );
    return null;
  }
}
