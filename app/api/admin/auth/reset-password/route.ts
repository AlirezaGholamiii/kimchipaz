import { NextRequest, NextResponse } from 'next/server';
import { createSessionToken, getAdminSessionCookie, hashOtp, hashPassword } from '@/lib/admin-auth';
import { getPrimaryAdmin } from '@/lib/admin-data';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  const { otp, password } = await req.json();
  const admin = await getPrimaryAdmin();

  if (!admin) {
    return NextResponse.json({ error: 'Admin account is not configured' }, { status: 500 });
  }

  const { data: resetRow, error: resetError } = await supabaseAdmin
    .from('admin_reset_otps')
    .select('*')
    .eq('admin_id', admin.id)
    .is('used_at', null)
    .order('created_at', { ascending: false })
    .limit(1)
    .single();

  if (resetError || !resetRow) {
    return NextResponse.json({ error: 'No active reset code found' }, { status: 400 });
  }

  if (new Date(resetRow.expires_at).getTime() < Date.now()) {
    return NextResponse.json({ error: 'Reset code expired' }, { status: 400 });
  }

  if (hashOtp(otp ?? '') !== resetRow.otp_hash) {
    return NextResponse.json({ error: 'Invalid reset code' }, { status: 400 });
  }

  const { error } = await supabaseAdmin
    .from('admin_users')
    .update({
      password_hash: hashPassword(password ?? ''),
      updated_at: new Date().toISOString(),
    })
    .eq('id', admin.id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  await supabaseAdmin
    .from('admin_reset_otps')
    .update({ used_at: new Date().toISOString() })
    .eq('id', resetRow.id);

  const res = NextResponse.json({ success: true });
  res.cookies.set(getAdminSessionCookie(createSessionToken(admin.id)));
  return res;
}
