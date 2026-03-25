import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  // Delete all order_items first (cascade would also work)
  const { error: oiErr } = await supabaseAdmin
    .from('order_items')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000'); // delete all

  if (oiErr) return NextResponse.json({ error: oiErr.message }, { status: 500 });

  // Delete all orders
  const { error: oErr } = await supabaseAdmin
    .from('orders')
    .delete()
    .neq('id', '00000000-0000-0000-0000-000000000000');

  if (oErr) return NextResponse.json({ error: oErr.message }, { status: 500 });

  return NextResponse.json({ success: true, message: 'Daily reset complete' });
}
