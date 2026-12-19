import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSessionFromCookies } from '@/lib/auth';
import { mutateDb, readDb, syncCollectionToMongo } from '@/lib/store';
import { safeId } from '@/lib/utils';
import type { ContactMessage } from '@/lib/types';

export async function GET() {
  const session = await getSessionFromCookies();
  if (!session || session.role !== 'admin') {
    return NextResponse.json({ error: 'Admin access required.' }, { status: 403 });
  }
  const db = await readDb();
  return NextResponse.json({ messages: db.messages });
}

const ContactSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: z.string().max(25).optional(),
  subject: z.string().min(3).max(120),
  message: z.string().min(10).max(2000),
});

export async function POST(req: Request) {
  const parsed = ContactSchema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Invalid message' }, { status: 400 });
  }
  const msg: ContactMessage = {
    id: safeId('msg'),
    ...parsed.data,
    status: 'new',
    createdAt: new Date().toISOString(),
  };
  await mutateDb((db) => {
    db.messages.unshift(msg);
  });
  await syncCollectionToMongo('messages', 'upsert', msg as unknown as { id: string } & Record<string, unknown>);
  return NextResponse.json({ message: msg }, { status: 201 });
}
