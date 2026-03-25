'use client';

import { LogOut } from 'lucide-react';

export default function AdminLogoutButton() {
  async function logout() {
    await fetch('/api/admin/auth/logout', { method: 'POST' });
    window.location.reload();
  }

  return (
    <button
      onClick={logout}
      className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-white/40 hover:text-white/70 hover:bg-white/5 transition-colors text-sm w-full"
    >
      <LogOut size={16} />
      Sign out
    </button>
  );
}
