import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { sendAdminOrderNotification } from '@/lib/notifications';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');

  let query = supabaseAdmin
    .from('orders')
    .select('*, order_items(*)')
    .order('created_at', { ascending: false });

  if (status) query = query.eq('status', status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name: customer_name, phone, address, notes, total, items } = body;

  // ── 1. Validate stock ─────────────────────────────────────────
  for (const item of items) {
    const { data: mi, error } = await supabaseAdmin
      .from('menu_items')
      .select('id, name, stock, active')
      .eq('id', item.menu_item_id)
      .single();

    if (error || !mi) {
      return NextResponse.json({ error: `Item not found: ${item.item_name}` }, { status: 400 });
    }
    if (!mi.active) {
      return NextResponse.json({ error: `"${mi.name}" is no longer available.` }, { status: 400 });
    }
    if (mi.stock < item.quantity) {
      return NextResponse.json({
        error: mi.stock === 0
          ? `"${mi.name}" is sold out.`
          : `Only ${mi.stock} of "${mi.name}" left.`
      }, { status: 400 });
    }
  }

  // ── 2. Insert order ───────────────────────────────────────────
  const { data: order, error: oErr } = await supabaseAdmin
    .from('orders')
    .insert({ customer_name, phone, address, notes, total, status: 'new' })
    .select()
    .single();

  if (oErr) return NextResponse.json({ error: oErr.message }, { status: 500 });

  // ── 3. Insert order_items ─────────────────────────────────────
  const orderItems = items.map((i: { menu_item_id: string; item_name: string; item_price: number; quantity: number }) => ({
    order_id:     order.id,
    menu_item_id: i.menu_item_id,
    item_name:    i.item_name,
    item_price:   i.item_price,
    quantity:     i.quantity,
  }));

  const { error: oiErr } = await supabaseAdmin.from('order_items').insert(orderItems);
  if (oiErr) return NextResponse.json({ error: oiErr.message }, { status: 500 });

  // ── 4. Decrement stock ────────────────────────────────────────
  for (const item of items) {
    await supabaseAdmin.rpc('decrement_stock', {
      item_id: item.menu_item_id,
      qty:     item.quantity,
    });
  }

  try {
    await sendAdminOrderNotification({
      orderId: order.id,
      customerName: customer_name,
      phone,
      total: Number(total),
      items,
    });
  } catch (error) {
    console.error('Failed to send admin order notification', error);
  }

  return NextResponse.json({ orderId: order.id }, { status: 201 });
}
