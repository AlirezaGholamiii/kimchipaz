import { NextRequest, NextResponse } from 'next/server';
import { requireAdmin } from '@/lib/admin-api';
import { supabaseAdmin } from '@/lib/supabase-admin';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const all = searchParams.get('all') === '1';  // admin wants inactive too

  if (all) {
    const auth = await requireAdmin(req);
    if (!auth.ok) return auth.response;
  }

  let query = supabaseAdmin
    .from('menu_items')
    .select('*')
    .order('category')
    .order('name');

  if (!all) query = query.eq('active', true);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: NextRequest) {
  const auth = await requireAdmin(req);
  if (!auth.ok) return auth.response;

  const body = await req.json();
  const { name, name_fa, description, description_fa, price, image_url, category, stock, featured, active } = body;

  const { data, error } = await supabaseAdmin
    .from('menu_items')
    .insert({
      name,
      name_fa,
      description,
      description_fa,
      price,
      image_url,
      category,
      stock: stock ?? 0,
      featured: featured ?? false,
      active: active ?? true,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}
