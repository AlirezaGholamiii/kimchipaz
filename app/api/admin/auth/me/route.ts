import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  return NextResponse.json({
    user: {
      id: auth.admin.id,
      email: auth.admin.email,
      phone: auth.admin.phone,
    },
  });
}
