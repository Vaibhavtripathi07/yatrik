import { NextResponse } from 'next/server';
import { z } from 'zod';

const Schema = z.object({ email: z.string().email() });

export async function POST(req: Request) {
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
  }
  // Never reveal whether an account exists to prevent user enumeration
  return NextResponse.json({
    success: true,
    message:
      'If an account exists for that email, password reset instructions have been queued. (Email delivery is disabled in local dev mode.)',
  });
}
