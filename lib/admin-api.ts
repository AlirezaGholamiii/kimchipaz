import { NextRequest, NextResponse } from 'next/server';
import { getAdminSessionFromRequest } from '@/lib/admin-auth';
import { getPrimaryAdmin } from '@/lib/admin-data';

export async function requireAdmin(req: NextRequest) {
  const session = getAdminSessionFromRequest(req);
  if (!session) {
    return { ok: false as const, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  const admin = await getPrimaryAdmin();
  if (!admin || admin.id !== session.adminId) {
    return { ok: false as const, response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }) };
  }

  return { ok: true as const, admin };
}
