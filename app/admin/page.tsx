'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  ShoppingBag, DollarSign, Clock, ChefHat,
  Crown, Users, RefreshCw, Loader2, AlertTriangle,
} from 'lucide-react';
import { DashboardStats } from '@/lib/types';

function StatCard({ label, value, sub, icon: Icon, color }: {
  label: string; value: string | number; sub?: string;
  icon: React.ElementType; color: string;
}) {
  return (
    <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-white/5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-white/50 text-xs font-medium uppercase tracking-wider">{label}</p>
        <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${color}`}>
          <Icon size={16} />
        </div>
      </div>
      <p className="font-display text-3xl font-bold text-white">{value}</p>
      {sub && <p className="text-white/40 text-xs mt-1">{sub}</p>}
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats]     = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [resetMsg, setResetMsg]   = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/admin/dashboard');
    const d   = await res.json();
    setStats(d);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleReset = async () => {
    if (!confirm('⚠️ This will delete ALL orders. Are you sure?')) return;
    setResetting(true);
    const res = await fetch('/api/admin/daily-reset', {
      method: 'POST',
    });
    const d = await res.json();
    setResetMsg(d.success ? '✅ Reset complete' : `❌ ${d.error}`);
    setResetting(false);
    await load();
    setTimeout(() => setResetMsg(''), 4000);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-screen">
      <Loader2 size={32} className="animate-spin text-amber" />
    </div>
  );

  const s = stats!;

  return (
    <div className="p-6 md:p-8 max-w-5xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex items-center gap-3">
          {resetMsg && <span className="text-xs text-white/60 bg-white/5 px-3 py-2 rounded-xl">{resetMsg}</span>}
          <button
            onClick={handleReset}
            disabled={resetting}
            className="flex items-center gap-2 px-4 py-2 bg-red-900/40 text-red-400 hover:bg-red-900/60 border border-red-800/50 rounded-xl text-sm font-medium transition-colors disabled:opacity-50"
          >
            {resetting ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
            Daily reset
          </button>
          <button
            onClick={load}
            className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white/70 transition-colors"
          >
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* ── Today stats ── */}
      <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-3">Today</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard label="Orders today"   value={s.todayOrders}             sub="since midnight"        icon={ShoppingBag}  color="bg-blue-500/20 text-blue-400" />
        <StatCard label="Revenue today"  value={`$${s.todayRevenue.toFixed(2)}`} sub="after fees"      icon={DollarSign}   color="bg-amber/20 text-amber" />
        <StatCard label="New orders"     value={s.newOrders}               sub="awaiting action"       icon={Clock}        color="bg-orange-500/20 text-orange-400" />
        <StatCard label="Preparing"      value={s.preparingOrders}         sub="in the kitchen"        icon={ChefHat}      color="bg-purple-500/20 text-purple-400" />
      </div>

      {/* ── All-time stats ── */}
      <p className="text-white/30 text-xs font-semibold uppercase tracking-widest mb-3">All time</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total orders"   value={s.totalOrders}             sub="since launch"          icon={ShoppingBag}  color="bg-white/5 text-white/60" />
        <StatCard label="Total revenue"  value={`$${s.totalRevenue.toFixed(2)}`}                       icon={DollarSign}   color="bg-white/5 text-white/60" />
        <StatCard label="VIP customers"  value={s.vipCustomers}            sub="5+ orders"             icon={Crown}        color="bg-yellow-500/20 text-yellow-400" />
        <StatCard label="Repeat customers" value={s.repeatCustomers}       sub="2+ orders"             icon={Users}        color="bg-green-500/20 text-green-400" />
      </div>

      {/* Reset warning */}
      <div className="mt-8 flex items-start gap-3 bg-orange-900/20 border border-orange-700/30 rounded-2xl p-4">
        <AlertTriangle size={18} className="text-orange-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-orange-300 text-sm font-medium">Daily reset</p>
          <p className="text-orange-400/70 text-xs mt-0.5">
            The daily reset button clears all orders from the database. 
            This action is permanent and cannot be undone. Use with caution.
          </p>
        </div>
      </div>
    </div>
  );
}
