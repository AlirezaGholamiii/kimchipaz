'use client';

import { useEffect, useState, useCallback } from 'react';
import { RefreshCw, Loader2, Crown, ChevronDown, ChevronUp, Phone } from 'lucide-react';
import { Order, OrderStatus } from '@/lib/types';

const STATUS_OPTS: OrderStatus[] = ['new', 'preparing', 'delivered', 'cancelled'];

const STATUS_STYLES: Record<OrderStatus, string> = {
  new:        'bg-blue-900/40 text-blue-400 border-blue-800/40',
  preparing:  'bg-orange-900/40 text-orange-400 border-orange-800/40',
  delivered:  'bg-green-900/40 text-green-400 border-green-800/40',
  cancelled:  'bg-red-900/40 text-red-400 border-red-800/40',
};

function Badge({ status }: { status: OrderStatus }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border capitalize ${STATUS_STYLES[status]}`}>
      {status}
    </span>
  );
}

export default function AdminOrdersPage() {
  const [orders, setOrders]   = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter]   = useState<OrderStatus | 'all'>('all');
  const [expanded, setExpanded] = useState<Set<string>>(new Set());
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  // Track repeat/VIP by phone
  const [phoneCounts, setPhoneCounts] = useState<Record<string, number>>({});

  const load = useCallback(async () => {
    setLoading(true);
    const res = await fetch('/api/orders');
    const data: Order[] = await res.json();
    setOrders(data);
    // Build phone frequency map
    const counts: Record<string, number> = {};
    data.forEach(o => { counts[o.phone] = (counts[o.phone] ?? 0) + 1; });
    setPhoneCounts(counts);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const toggleExpand = (id: string) => {
    setExpanded(prev => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const updateStatus = async (id: string, status: OrderStatus) => {
    setUpdatingId(id);
    await fetch(`/api/orders/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    await load();
    setUpdatingId(null);
  };

  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter);

  return (
    <div className="p-6 md:p-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-white">Orders</h1>
          <p className="text-white/40 text-sm mt-1">{orders.length} total · {orders.filter(o => o.status === 'new').length} new</p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-2 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-sm text-white/70 transition-colors"
        >
          <RefreshCw size={14} /> Refresh
        </button>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-1">
        {(['all', ...STATUS_OPTS] as const).map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium capitalize transition-colors ${
              filter === s
                ? 'bg-amber text-white'
                : 'bg-white/5 text-white/50 hover:bg-white/10 hover:text-white'
            }`}
          >
            {s === 'all' ? `All (${orders.length})` : `${s} (${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {/* Orders list */}
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={28} className="animate-spin text-amber" /></div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-20 text-white/30">
          <p className="text-4xl mb-3">📭</p>
          <p>No {filter !== 'all' ? filter : ''} orders yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => {
            const isExpanded = expanded.has(order.id);
            const phoneCount = phoneCounts[order.phone] ?? 1;
            const isVip      = phoneCount >= 5;
            const isRepeat   = phoneCount >= 2 && !isVip;

            return (
              <div key={order.id} className="bg-[#1A1A1A] rounded-2xl border border-white/5 overflow-hidden">
                {/* Row header */}
                <div className="flex items-center justify-between px-5 py-4 gap-4 flex-wrap">
                  <div className="flex items-center gap-3 min-w-0">
                    <button onClick={() => toggleExpand(order.id)} className="text-white/30 hover:text-white/70 transition-colors shrink-0">
                      {isExpanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-white">{order.customer_name}</p>
                        {isVip && (
                          <span className="flex items-center gap-1 text-xs bg-yellow-900/40 text-yellow-400 border border-yellow-800/40 px-2 py-0.5 rounded-full">
                            <Crown size={10} /> VIP
                          </span>
                        )}
                        {isRepeat && (
                          <span className="text-xs bg-blue-900/30 text-blue-400 border border-blue-800/30 px-2 py-0.5 rounded-full">
                            Repeat ({phoneCount}×)
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-3 text-white/30 text-xs mt-0.5">
                        <span className="flex items-center gap-1"><Phone size={10} />{order.phone}</span>
                        <span>·</span>
                        <span>#{order.id.slice(0, 8).toUpperCase()}</span>
                        <span>·</span>
                        <span>{new Date(order.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 ml-auto">
                    <span className="font-display font-bold text-amber">${Number(order.total).toFixed(2)}</span>
                    <Badge status={order.status} />

                    {/* Status dropdown */}
                    <div className="relative">
                      {updatingId === order.id ? (
                        <Loader2 size={16} className="animate-spin text-amber" />
                      ) : (
                        <select
                          value={order.status}
                          onChange={e => updateStatus(order.id, e.target.value as OrderStatus)}
                          className="bg-white/5 border border-white/10 text-white/70 text-xs rounded-lg px-2 py-1.5 focus:outline-none focus:border-amber cursor-pointer"
                        >
                          {STATUS_OPTS.map(s => (
                            <option key={s} value={s} className="bg-[#1A1A1A] capitalize">{s}</option>
                          ))}
                        </select>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded detail */}
                {isExpanded && (
                  <div className="border-t border-white/5 px-5 py-4 space-y-4 animate-fade-in">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-white/30 text-xs mb-1">Address</p>
                        <p className="text-white/80">{order.address}</p>
                      </div>
                      {order.notes && (
                        <div>
                          <p className="text-white/30 text-xs mb-1">Notes</p>
                          <p className="text-white/80 italic">"{order.notes}"</p>
                        </div>
                      )}
                    </div>

                    {/* Items */}
                    {order.order_items && order.order_items.length > 0 && (
                      <div>
                        <p className="text-white/30 text-xs mb-2">Items</p>
                        <div className="space-y-1.5">
                          {order.order_items.map(oi => (
                            <div key={oi.id} className="flex items-center justify-between bg-white/3 rounded-xl px-3 py-2">
                              <span className="text-white/80 text-sm">{oi.item_name}</span>
                              <div className="flex items-center gap-3 text-white/50 text-sm">
                                <span>×{oi.quantity}</span>
                                <span className="text-amber font-semibold">${(oi.item_price * oi.quantity).toFixed(2)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
