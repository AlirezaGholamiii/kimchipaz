import { supabaseAdmin } from '@/lib/supabase-admin';
import { hashPassword } from '@/lib/admin-auth';

export interface AdminUser {
  id: string;
  email: string;
  phone: string | null;
  password_hash: string;
  created_at: string;
  updated_at: string;
}

export async function ensureDefaultAdmin() {
  const { data: existing } = await supabaseAdmin
    .from('admin_users')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (existing) return;

  const email = process.env.ADMIN_EMAIL;
  const password = process.env.ADMIN_PASSWORD;

  if (!email || !password) return;

  await supabaseAdmin.from('admin_users').insert({
    email,
    phone: process.env.ADMIN_PHONE ?? null,
    password_hash: hashPassword(password),
  });
}

export async function getPrimaryAdmin() {
  await ensureDefaultAdmin();

  const { data, error } = await supabaseAdmin
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: true })
    .limit(1)
    .single<AdminUser>();

  if (error) return null;
  return data;
}
