# KimchiPaz — Persian Food Ordering App

A full-stack Persian food ordering platform built with **Next.js 15 App Router**, **Tailwind CSS**, and **Supabase**.

---

## ✨ Features

### Customer Side
- **Bilingual English/Farsi UI** with RTL switching
- **Persian-focused homepage** with featured dishes and brand copy
- **Menu page** with search, category filters, live stock indicators, and Farsi dish metadata
- **Cart** with quantity controls and free delivery threshold
- **Checkout** with name, phone, address, notes
- **Order confirmation** with WhatsApp confirmation link

### Admin Panel (`/admin`)
- **Password-protected admin login**
- **Forgot-password flow** using OTP delivered by configured admin email or SMS
- **Dashboard** — orders, revenue, VIP customers, new/preparing counts
- **Menu management** — add/edit/delete items, image upload, toggle active/featured
- **Persian menu seed** — replace existing menu with Persian sample dishes
- **Orders page** — list all orders, filter by status, update status inline
- **Daily reset** — clear all orders with one click

### Business Logic
- Stock decrements atomically when an order is placed
- Orders blocked when item is out of stock
- New orders trigger admin notifications by email and optionally SMS
- Repeat customers tracked by phone number
- VIP badge shown for customers with 5+ orders
- Featured item toggle per menu item
- WhatsApp link auto-generated with order details

---

## 🚀 Setup Instructions

### 1. Clone and install

```bash
git clone <your-repo>
cd ember-co-food-app
npm install
```

### 2. Create a Supabase project

1. Go to [supabase.com](https://supabase.com) and create a new project
2. Wait for it to provision (~1 minute)

### 3. Run the database schema

In your Supabase Dashboard → **SQL Editor**, run these files **in order**:

1. `supabase/schema.sql` — creates tables, indexes, RLS policies, and seed data
2. `supabase/functions.sql` — creates the stock decrement function, customer_stats view, and storage bucket

If your Supabase project already exists, also run:

3. `supabase/admin-upgrade.sql` — adds Farsi menu fields and admin auth/reset tables

### 4. Configure environment variables

```bash
cp .env.example .env.local
```

Fill in `.env.local`:

| Variable | Where to find it |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → Project Settings → API → Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → Project Settings → API → anon public |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → Project Settings → API → service_role secret |
| `ADMIN_SECRET` | Any random string you choose |
| `ADMIN_SESSION_SECRET` | Another random string used to sign admin sessions |
| `ADMIN_EMAIL` | Admin login email |
| `ADMIN_PASSWORD` | Initial admin password used to bootstrap the admin account |
| `ADMIN_PHONE` | Optional admin phone for SMS OTP / SMS notifications |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Your WhatsApp Business number (digits only, e.g. `15551234567`) |
| `RESEND_API_KEY` | Resend API key for email OTP / order notifications |
| `NOTIFY_FROM_EMAIL` | Verified sender email/domain in Resend |
| `TWILIO_ACCOUNT_SID` | Optional Twilio SID for SMS OTP / notifications |
| `TWILIO_AUTH_TOKEN` | Optional Twilio auth token |
| `TWILIO_FROM_PHONE` | Optional Twilio sender number |

### 5. Configure image storage

In Supabase Dashboard → **Storage**:
1. Create a bucket named `food-images`
2. Set it to **Public**

Or run the SQL in `supabase/functions.sql` which does this automatically.

### 6. Run the app

```bash
npm run dev
```

Visit:
- **Customer site**: http://localhost:3000
- **Admin panel**: http://localhost:3000/admin

---

## 📁 Folder Structure

```
ember-co-food-app/
├── app/
│   ├── layout.tsx              # Root layout (fonts, CartProvider)
│   ├── globals.css             # Design tokens + Tailwind
│   ├── page.tsx                # Homepage
│   ├── menu/
│   │   └── page.tsx            # Menu page
│   ├── cart/
│   │   └── page.tsx            # Cart + checkout
│   ├── order-confirmation/
│   │   └── page.tsx            # Post-order confirmation
│   ├── admin/
│   │   ├── layout.tsx          # Admin sidebar layout
│   │   ├── page.tsx            # Dashboard
│   │   ├── menu/page.tsx       # Menu management
│   │   └── orders/page.tsx     # Order management
│   └── api/
│       ├── menu/route.ts       # GET all menu, POST new item
│       ├── menu/[id]/route.ts  # GET/PUT/DELETE item by id
│       ├── orders/route.ts     # GET all orders, POST new order
│       ├── orders/[id]/route.ts # GET/PATCH order by id
│       └── admin/
│           ├── dashboard/route.ts     # Dashboard stats
│           ├── daily-reset/route.ts   # Delete all orders
│           └── upload-image/route.ts  # Upload to Supabase Storage
├── components/
│   ├── ui/
│   │   └── Navbar.tsx          # Shared navbar with cart count
│   └── menu/
│       └── MenuCard.tsx        # Menu item card with cart controls
├── context/
│   └── CartContext.tsx         # Cart state (localStorage persisted)
├── lib/
│   ├── types.ts                # TypeScript interfaces
│   ├── supabase.ts             # Supabase browser client
│   └── supabase-admin.ts       # Supabase server client (service key)
├── supabase/
│   ├── schema.sql              # Database schema + seed data
│   └── functions.sql           # RPC functions + storage bucket
├── .env.example                # Environment variable template
├── next.config.js
├── tailwind.config.ts
└── tsconfig.json
```

---

## 🔒 Security Notes

- `SUPABASE_SERVICE_ROLE_KEY` is only used server-side in API routes — never exposed to the browser
- Admin access is cookie-session protected and backed by the `admin_users` table
- Password reset requires a configured email or SMS delivery provider

---

## 🌐 Deploy to Vercel

```bash
npm i -g vercel
vercel
```

Add all environment variables from `.env.local` to your Vercel project settings.

---

## 📱 WhatsApp Integration

After an order is placed, the confirmation page shows a **"Confirm via WhatsApp"** button. Clicking it opens WhatsApp with a pre-filled message containing the order ID and total, directed to your `NEXT_PUBLIC_WHATSAPP_NUMBER`.

For automated confirmations, consider integrating the [WhatsApp Business API](https://developers.facebook.com/docs/whatsapp) or a service like Twilio.
