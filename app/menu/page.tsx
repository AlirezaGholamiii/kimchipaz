'use client';

import { useEffect, useState, useCallback } from 'react';
import { Search } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import MenuCard from '@/components/menu/MenuCard';
import { supabase } from '@/lib/supabase';
import { MenuItem } from '@/lib/types';
import { useLanguage } from '@/context/LanguageContext';
import { getMenuItemName, pickText } from '@/lib/i18n';

const ALL = 'All';

export default function MenuPage() {
  const [items, setItems]       = useState<MenuItem[]>([]);
  const [loading, setLoading]   = useState(true);
  const [category, setCategory] = useState(ALL);
  const [search, setSearch]     = useState('');
  const { language } = useLanguage();

  const load = useCallback(async () => {
    setLoading(true);
    const { data } = await supabase
      .from('menu_items')
      .select('*')
      .eq('active', true)
      .order('featured', { ascending: false })
      .order('category');
    setItems(data ?? []);
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  const categories = [ALL, ...Array.from(new Set(items.map(i => i.category)))];

  const filtered = items.filter(item => {
    const matchCat = category === ALL || item.category === category;
    const name = getMenuItemName(item, language).toLowerCase();
    const matchQ   = !search || name.includes(search.toLowerCase());
    return matchCat && matchQ;
  });

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">

        {/* Header */}
        <div className="mb-8 animate-fade-up">
          <p className="text-amber text-sm font-semibold uppercase tracking-widest mb-1">
            {pickText(language, 'What are you craving?', 'امروز هوس چه غذایی کرده اید؟')}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-bold text-charcoal">
            {pickText(language, 'Our menu', 'منوی غذا')}
          </h1>
        </div>

        {/* Search + filter bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              type="text"
              placeholder={pickText(language, 'Search dishes…', 'جستجوی غذا…')}
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-surface rounded-xl text-sm focus:outline-none focus:border-amber"
            />
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 px-4 py-2 rounded-xl text-sm font-medium transition-all ${
                  category === cat
                    ? 'bg-charcoal text-cream shadow-sm'
                    : 'bg-white border border-surface text-muted hover:border-amber hover:text-charcoal'
                }`}
              >
                {cat === ALL ? pickText(language, 'All', 'همه') : cat}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white rounded-2xl overflow-hidden border border-surface animate-pulse">
                <div className="h-44 bg-surface" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-surface rounded w-3/4" />
                  <div className="h-3 bg-surface rounded w-full" />
                  <div className="h-10 bg-surface rounded-xl" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-20 text-muted">
            <p className="text-4xl mb-3">🍽️</p>
            <p className="font-display text-xl text-charcoal mb-1">{pickText(language, 'Nothing here', 'موردی پیدا نشد')}</p>
            <p className="text-sm">{pickText(language, 'Try a different category or search term', 'دسته بندی یا عبارت جستجو را تغییر دهید')}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((item, i) => (
              <div key={item.id} className="animate-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <MenuCard item={item} />
              </div>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
