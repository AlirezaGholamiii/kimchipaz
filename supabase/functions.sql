-- ============================================================
-- ADDITIONAL SQL: Add this to your Supabase SQL Editor
-- AFTER running schema.sql
-- ============================================================

-- ── Stock decrement function (atomic, prevents race conditions) ──
create or replace function decrement_stock(item_id uuid, qty integer)
returns void
language plpgsql
as $$
begin
  update menu_items
  set stock = greatest(0, stock - qty)
  where id = item_id;
end;
$$;

-- ── Customer order count view (for VIP tracking) ─────────────
create or replace view customer_stats as
select
  phone,
  count(*) as order_count,
  sum(total) as total_spent,
  max(created_at) as last_order_at,
  case when count(*) >= 5 then true else false end as is_vip
from orders
group by phone;

-- ── Storage bucket for food images ────────────────────────────
-- Run this in the Supabase Dashboard → Storage → New Bucket
-- Bucket name: food-images
-- Public: YES (so images are publicly accessible)

-- Or via SQL (requires storage extension):
insert into storage.buckets (id, name, public)
values ('food-images', 'food-images', true)
on conflict (id) do nothing;

-- Allow public uploads to food-images bucket
create policy "public upload food images"
on storage.objects for insert
with check (bucket_id = 'food-images');

create policy "public read food images"
on storage.objects for select
using (bucket_id = 'food-images');
