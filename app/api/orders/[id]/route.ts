import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';
import { sendCustomerOrderStatusNotification } from '@/lib/notifications';
import { supabaseAdmin } from '@/lib/supabase-admin';
import { OrderStatus } from '@/lib/types';

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { data, error } = await supabaseAdmin
    .from('orders')
    .select('*, order_items(*)')
    .eq('id', id)
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 404 });
  return NextResponse.json(data);
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;
  const { id } = await params;

  const body = await req.json();

  const { data: existingOrder, error: existingError } = await supabaseAdmin
    .from('orders')
    .select('id, customer_name, phone, status')
    .eq('id', id)
    .single();

  if (existingError || !existingOrder) {
    return NextResponse.json({ error: existingError?.message ?? 'Order not found' }, { status: 404 });
  }

  const { data, error } = await supabaseAdmin
    .from('orders')
    .update(body)
    .eq('id', id)
    .select()
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  if (body.status && body.status !== existingOrder.status) {
    try {
      await sendCustomerOrderStatusNotification({
        orderId: data.id,
        customerName: data.customer_name,
        phone: data.phone,
        status: body.status as OrderStatus,
      });
    } catch (notificationError) {
      console.error('Failed to send customer status notification', notificationError);
    }
  }

  return NextResponse.json(data);
}
