import { NextResponse } from 'next/server';
import { hashOtp } from '@/lib/admin-auth';
import { getPrimaryAdmin } from '@/lib/admin-data';
import { sendAdminResetOtp } from '@/lib/notifications';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST() {
  const admin = await getPrimaryAdmin();
  if (!admin) return NextResponse.json({ error: 'Admin account is not configured' }, { status: 500 });

  const result = await sendAdminResetOtp();
  if (!result.email.ok && !result.sms.ok) {
    return NextResponse.json({ error: 'Reset delivery is not configured. Set email or SMS provider env vars.' }, { status: 500 });
  }

  await supabaseAdmin
    .from('admin_reset_otps')
    .update({ used_at: new Date().toISOString() })
    .eq('admin_id', admin.id)
    .is('used_at', null);

  const expiresAt = new Date(Date.now() + 1000 * 60 * 10).toISOString();
  const { error } = await supabaseAdmin.from('admin_reset_otps').insert({
    admin_id: admin.id,
    otp_hash: hashOtp(result.otp),
    expires_at: expiresAt,
  });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({
    success: true,
    message: result.email.ok
      ? `A reset code was sent to ${admin.email}.`
      : 'A reset code was sent to the configured admin phone number.',
  });
}
