-- ============================================================
-- FOOD ORDERING APP — SUPABASE SCHEMA
-- Run this in your Supabase SQL Editor
-- ============================================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── MENU ITEMS ───────────────────────────────────────────
create table menu_items (
  id          uuid primary key default uuid_generate_v4(),
  name        text not null,
  name_fa     text,
  description text,
  description_fa text,
  price       numeric(10,2) not null,
  image_url   text,
  category    text not null default 'Main',
  stock       integer not null default 0,
  featured    boolean not null default false,
  active      boolean not null default true,
  created_at  timestamptz default now()
);

-- ─── ORDERS ───────────────────────────────────────────────
create table orders (
  id              uuid primary key default uuid_generate_v4(),
  customer_name   text not null,
  phone           text not null,
  address         text not null,
  notes           text,
  status          text not null default 'new'
                    check (status in ('new','preparing','delivered','cancelled')),
  total           numeric(10,2) not null,
  whatsapp_sent   boolean default false,
  created_at      timestamptz default now()
);

create table admin_users (
  id            uuid primary key default uuid_generate_v4(),
  email         text not null unique,
  phone         text unique,
  password_hash text not null,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create table admin_reset_otps (
  id          uuid primary key default uuid_generate_v4(),
  admin_id    uuid not null references admin_users(id) on delete cascade,
  otp_hash    text not null,
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz default now()
);

-- ─── ORDER ITEMS ──────────────────────────────────────────
create table order_items (
  id            uuid primary key default uuid_generate_v4(),
  order_id      uuid references orders(id) on delete cascade,
  menu_item_id  uuid references menu_items(id),
  item_name     text not null,   -- snapshot at time of order
  item_price    numeric(10,2) not null,
  quantity      integer not null default 1,
  created_at    timestamptz default now()
);

-- ─── INDEXES ──────────────────────────────────────────────
create index idx_orders_phone      on orders(phone);
create index idx_orders_status     on orders(status);
create index idx_orders_created    on orders(created_at desc);
create index idx_order_items_order on order_items(order_id);
create index idx_admin_reset_otps_admin on admin_reset_otps(admin_id, created_at desc);

-- ─── REALTIME ─────────────────────────────────────────────
alter publication supabase_realtime add table orders;
alter publication supabase_realtime add table menu_items;

-- ─── ROW LEVEL SECURITY ───────────────────────────────────
-- For a simple app we allow public reads; admin routes use service key

alter table menu_items enable row level security;
alter table orders      enable row level security;
alter table order_items enable row level security;
alter table admin_users enable row level security;
alter table admin_reset_otps enable row level security;

-- Public can read active menu items
create policy "public read menu"
  on menu_items for select
  using (active = true);

-- Public can insert orders
create policy "public insert orders"
  on orders for insert
  with check (true);

-- Public can insert order_items
create policy "public insert order_items"
  on order_items for insert
  with check (true);

-- Public can read their own order (by id — used on confirmation page)
create policy "public read own order"
  on orders for select
  using (true);   -- tighten this if you add auth

create policy "public read order_items"
  on order_items for select
  using (true);

-- ─── SEED DATA ────────────────────────────────────────────
insert into menu_items (name, name_fa, description, description_fa, price, category, stock, featured, image_url) values
  ('Chelo Kebab Koobideh', 'چلو کباب کوبیده', 'Two skewers of saffron-seasoned ground beef kebab with grilled tomato and steamed basmati rice.', 'دو سیخ کباب کوبیده زعفرانی با گوجه کبابی و برنج ایرانی.', 18.99, 'Kebab', 20, true, 'https://images.unsplash.com/photo-1544025162-d76694265947?w=1200&auto=format&fit=crop&q=80'),
  ('Joojeh Kebab', 'جوجه کباب', 'Charcoal grilled saffron chicken with lavash, grilled pepper, and sumac.', 'مرغ مزه دار شده با زعفران، کبابی روی آتش با لواش و سماق.', 17.49, 'Kebab', 18, true, 'https://images.unsplash.com/photo-1529193591184-b1d58069ecdd?w=1200&auto=format&fit=crop&q=80'),
  ('Ghormeh Sabzi', 'قورمه سبزی', 'Slow-cooked herb stew with beef, red beans, dried lime, and Persian rice.', 'خورش سبزیجات معطر با گوشت، لوبیا قرمز، لیمو عمانی و برنج ایرانی.', 16.99, 'Khoresh', 16, true, 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=1200&auto=format&fit=crop&q=80'),
  ('Fesenjan', 'فسنجان', 'Pomegranate walnut stew with tender chicken and fragrant saffron rice.', 'خورش رب انار و گردو با مرغ نرم و برنج زعفرانی.', 19.49, 'Khoresh', 12, false, 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200&auto=format&fit=crop&q=80'),
  ('Zereshk Polo ba Morgh', 'زرشک پلو با مرغ', 'Braised chicken with saffron rice, barberries, pistachio, and almond slivers.', 'مرغ مجلسی با برنج زعفرانی، زرشک، خلال پسته و بادام.', 17.99, 'Rice Dish', 15, false, 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=1200&auto=format&fit=crop&q=80'),
  ('Baghali Polo ba Mahicheh', 'باقالی پلو با ماهیچه', 'Dill and fava bean rice served with slow-braised lamb shank.', 'برنج باقالی و شوید با ماهیچه پخته شده آرام.', 23.99, 'Rice Dish', 10, false, 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80'),
  ('Mirza Ghasemi', 'میرزا قاسمی', 'Smoked eggplant, tomato, garlic, and egg served warm with fresh bread.', 'بادمجان دودی، گوجه، سیر و تخم مرغ با نان تازه.', 9.99, 'Appetizer', 22, false, 'https://images.unsplash.com/photo-1547592180-85f173990554?w=1200&auto=format&fit=crop&q=80'),
  ('Mast o Khiar', 'ماست و خیار', 'Creamy yogurt dip with cucumber, mint, rose petals, and walnuts.', 'ماست خامه ای با خیار، نعنا، گل محمدی و گردو.', 6.49, 'Appetizer', 30, false, 'https://images.unsplash.com/photo-1482049016688-2d3e1b311543?w=1200&auto=format&fit=crop&q=80'),
  ('Shirazi Salad', 'سالاد شیرازی', 'Tomato, cucumber, onion, mint, and lime juice diced the classic way.', 'سالاد کلاسیک شیرازی با گوجه، خیار، پیاز، نعنا و آبلیمو.', 7.49, 'Salad', 24, false, 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=1200&auto=format&fit=crop&q=80'),
  ('Saffron Ice Cream', 'بستنی زعفرانی', 'Traditional Persian saffron ice cream with pistachio and rosewater.', 'بستنی سنتی زعفرانی با پسته و گلاب.', 5.99, 'Dessert', 20, false, 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1200&auto=format&fit=crop&q=80'),
  ('Persian Tea', 'چای ایرانی', 'Hot black tea brewed strong and served with cardamom and dates.', 'چای ایرانی پررنگ با هل و خرما.', 3.99, 'Drink', 50, false, 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=1200&auto=format&fit=crop&q=80');
