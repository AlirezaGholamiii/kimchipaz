import { NextResponse } from 'next/server';
import { getClearedAdminSessionCookie } from '@/lib/admin-auth';

export async function POST() {
  const res = NextResponse.json({ success: true });
  res.cookies.set(getClearedAdminSessionCookie());
  return res;
}
