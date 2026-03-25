import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, getAdminSessionCookie, verifyPassword } from '@/lib/admin-auth';
import { getPrimaryAdmin } from '@/lib/admin-data';

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  const admin = await getPrimaryAdmin();

  if (!admin || email?.toLowerCase() !== admin.email.toLowerCase() || !verifyPassword(password ?? '', admin.password_hash)) {
    return NextResponse.json({ error: 'Invalid email or password' }, { status: 401 });
  }

  const res = NextResponse.json({
    user: { id: admin.id, email: admin.email, phone: admin.phone },
  });

  res.cookies.set(getAdminSessionCookie(createSessionToken(admin.id)));
  return res;
}
