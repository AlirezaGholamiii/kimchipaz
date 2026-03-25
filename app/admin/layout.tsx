import type { Metadata } from 'next';
import Link from 'next/link';
import { LayoutDashboard, UtensilsCrossed, ClipboardList } from 'lucide-react';
import AdminAuthGate from '@/components/admin/AdminAuthGate';
import AdminLogoutButton from '@/components/admin/AdminLogoutButton';
import { getAdminSession } from '@/lib/admin-auth';
import { getPrimaryAdmin } from '@/lib/admin-data';

export const metadata: Metadata = { title: 'Admin — KimchiPaz' };

const navItems = [
  { href: '/admin',        label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/menu',   label: 'Menu',      icon: UtensilsCrossed },
  { href: '/admin/orders', label: 'Orders',    icon: ClipboardList },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getAdminSession();
  const admin = session ? await getPrimaryAdmin() : null;

  if (!session || !admin || session.adminId !== admin.id) {
    return <AdminAuthGate />;
  }

  return (
    <div className="flex min-h-screen bg-[#0F0F0F] text-white font-body">

      {/* ── Sidebar ── */}
      <aside className="w-56 shrink-0 bg-[#161616] border-r border-white/5 flex flex-col">
        <div className="px-6 py-5 border-b border-white/5">
          <p className="font-display font-bold text-lg text-white">
            Kimchi<span className="text-amber">Paz</span>
          </p>
          <p className="text-xs text-white/40 mt-0.5">Admin panel</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-colors text-sm font-medium"
            >
              <Icon size={16} />
              {label}
            </Link>
          ))}
        </nav>

        <div className="px-3 pb-4 border-t border-white/5 pt-3">
          <Link
            href="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors text-sm"
          >
            Back to site
          </Link>
          <AdminLogoutButton />
        </div>
      </aside>

      {/* ── Main content ── */}
      <main className="flex-1 overflow-auto bg-[#111111]">
        {children}
      </main>
    </div>
  );
}
