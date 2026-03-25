import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // All orders
  const { data: allOrders } = await supabaseAdmin
    .from('orders')
    .select('id, total, status, created_at, phone');

  if (!allOrders) return NextResponse.json({ error: 'Failed to fetch' }, { status: 500 });

  const todayOrders = allOrders.filter(o => new Date(o.created_at) >= today);

  // VIP + repeat customers by phone
  const phoneCounts: Record<string, number> = {};
  allOrders.forEach(o => {
    phoneCounts[o.phone] = (phoneCounts[o.phone] ?? 0) + 1;
  });
  const phones       = Object.values(phoneCounts);
  const repeatCustomers = phones.filter(c => c >= 2).length;
  const vipCustomers    = phones.filter(c => c >= 5).length;

  return NextResponse.json({
    totalOrders:      allOrders.length,
    totalRevenue:     allOrders.reduce((s, o) => s + Number(o.total), 0),
    todayOrders:      todayOrders.length,
    todayRevenue:     todayOrders.reduce((s, o) => s + Number(o.total), 0),
    newOrders:        allOrders.filter(o => o.status === 'new').length,
    preparingOrders:  allOrders.filter(o => o.status === 'preparing').length,
    vipCustomers,
    repeatCustomers,
  });
}
