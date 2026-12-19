import { NextResponse } from 'next/server';
import { z } from 'zod';
import {
  createSessionToken,
  hashPassword,
  sanitizeUser,
  setSessionCookie,
} from '@/lib/auth';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';
import { safeId } from '@/lib/utils';
import type { User } from '@/lib/types';

const RegisterSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  phone: z.string().optional(),
  city: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid registration details' },
        { status: 400 }
      );
    }

    const email = parsed.data.email.trim().toLowerCase();
    const db = await readDb();
    if (db.users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json(
        { error: 'An account with this email already exists.' },
        { status: 409 }
      );
    }

    const newUser: User = {
      id: safeId('user'),
      name: parsed.data.name.trim(),
      email,
      passwordHash: hashPassword(parsed.data.password),
      role: 'user',
      phone: parsed.data.phone?.trim(),
      city: parsed.data.city?.trim(),
      createdAt: new Date().toISOString(),
    };

    await mutateDb((store) => {
      store.users.push(newUser);
    });
    await syncCollectionToMongo('users', 'upsert', newUser as unknown as { id: string } & Record<string, unknown>);

    const token = await createSessionToken({
      userId: newUser.id,
      email: newUser.email,
      name: newUser.name,
      role: newUser.role,
    });

    const res = NextResponse.json({ user: sanitizeUser(newUser) }, { status: 201 });
    res.cookies.set(setSessionCookie(token));
    return res;
  } catch (err) {
    console.error('[AUTH REGISTER]', err);
    return NextResponse.json({ error: 'Unable to register account.' }, { status: 500 });
  }
}
