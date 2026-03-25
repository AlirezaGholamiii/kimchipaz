'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useState } from 'react';
import { ArrowRight, Clock, Star, Truck } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import Navbar from '@/components/ui/Navbar';
import { useLanguage } from '@/context/LanguageContext';
import { MenuItem } from '@/lib/types';
import { getMenuItemName, pickText } from '@/lib/i18n';

const perks = {
  en: [
    { icon: Clock, title: 'Fresh daily', sub: 'Cooked with saffron, herbs, and charcoal heat' },
    { icon: Star, title: 'Persian classics', sub: 'From kebab platters to khoresh and rice dishes' },
    { icon: Truck, title: 'Delivered warm', sub: 'Packed for family dinners and fast lunch orders' },
  ],
  fa: [
    { icon: Clock, title: 'تازه و روزانه', sub: 'پخت با زعفران، سبزی تازه و آتش زغالی' },
    { icon: Star, title: 'غذاهای اصیل ایرانی', sub: 'از کباب تا خورش و پلوهای سنتی' },
    { icon: Truck, title: 'ارسال گرم و سریع', sub: 'مناسب سفارش خانواده و ناهار روزانه' },
  ],
};

export default function HomePage() {
  const [featured, setFeatured] = useState<MenuItem[]>([]);
  const { language } = useLanguage();

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('menu_items')
        .select('*')
        .eq('featured', true)
        .eq('active', true)
        .limit(3);

      setFeatured(data ?? []);
    }

    load();
  }, []);

  const heroTitle = pickText(language, 'Persian food made for modern delivery', 'طعم اصیل ایرانی برای سفارش امروز شما');
  const heroBody = pickText(
    language,
    'Saffron rice, charcoal kebabs, and slow-cooked khoresh served in a bilingual ordering experience for Persian-speaking customers.',
    'چلو، کباب و خورش های ایرانی در یک تجربه سفارش دو زبانه برای مشتری فارسی زبان.'
  );

  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-charcoal text-cream">
          <div className="absolute inset-0 opacity-25 pointer-events-none">
            <div className="absolute top-[-80px] right-[-80px] h-96 w-96 rounded-full bg-amber blur-3xl" />
            <div className="absolute bottom-[-60px] left-[-60px] h-72 w-72 rounded-full bg-[#7f2d12] blur-3xl" />
          </div>

          <div className="relative mx-auto flex max-w-6xl flex-col items-center gap-10 px-4 py-20 md:flex-row md:py-32">
            <div className="flex-1 text-center md:text-left animate-fade-up">
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-amber/30 bg-amber/20 px-3 py-1.5 text-xs font-medium text-amber">
                <span className="inline-block h-2 w-2 animate-pulse-dot rounded-full bg-amber" />
                {pickText(language, 'Now serving Persian favorites', 'اکنون با منوی محبوب ایرانی')}
              </div>
              <h1 className="font-display mb-6 text-5xl font-black leading-[1.2] md:text-7xl">
                {heroTitle}
              </h1>
              <p className="font-body mb-8 max-w-xl text-lg text-cream/70 md:mx-0">
                {heroBody}
              </p>
              <Link
                href="/menu"
                className="inline-flex items-center gap-2 rounded-full bg-amber px-8 py-4 text-base font-semibold text-white shadow-lg shadow-amber/20 transition-all hover:bg-amber-dark active:scale-95"
              >
                {pickText(language, 'View the menu', 'مشاهده منو')}
                <ArrowRight size={18} className={language === 'fa' ? 'rtl-flip' : ''} />
              </Link>
            </div>

            {featured[0] && (
              <div className="flex flex-1 justify-center md:justify-end animate-fade-in">
                <div className="relative h-72 w-72 overflow-hidden rounded-3xl shadow-2xl md:h-96 md:w-96">
                  <Image
                    src={featured[0].image_url ?? 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800'}
                    alt={getMenuItemName(featured[0], language)}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/55 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4">
                    <p className="font-display text-lg font-bold leading-tight text-cream">
                      {getMenuItemName(featured[0], language)}
                    </p>
                    <p className="font-bold text-amber">${featured[0].price.toFixed(2)}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="border-y border-amber/20 bg-amber-lt">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3">
            {perks[language].map((perk, index) => (
              <div key={index} className="flex items-center gap-4 rounded-2xl bg-white p-4 shadow-sm">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber/10">
                  <perk.icon size={22} className="text-amber" />
                </div>
                <div>
                  <p className="font-display font-semibold text-charcoal">{perk.title}</p>
                  <p className="text-sm text-muted">{perk.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {featured.length > 0 && (
          <section className="mx-auto max-w-6xl px-4 py-16">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <p className="mb-1 text-sm font-semibold uppercase tracking-widest text-amber">
                  {pickText(language, "Chef's picks", 'پیشنهاد آشپز')}
                </p>
                <h2 className="font-display text-4xl font-bold text-charcoal">
                  {pickText(language, "Today's featured", 'غذاهای ویژه امروز')}
                </h2>
              </div>
              <Link href="/menu" className="hidden items-center gap-1 text-sm font-semibold text-amber transition-all hover:gap-2 sm:flex">
                {pickText(language, 'See all', 'مشاهده همه')}
                <ArrowRight size={16} className={language === 'fa' ? 'rtl-flip' : ''} />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {featured.map((item, index) => (
                <div key={item.id} className="group relative h-64 overflow-hidden rounded-2xl shadow-md animate-fade-up" style={{ animationDelay: `${index * 0.1}s` }}>
                  {item.image_url && (
                    <Image src={item.image_url} alt={getMenuItemName(item, language)} fill className="object-cover transition-transform duration-500 group-hover:scale-105" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                    <div>
                      <p className="font-display text-lg font-bold leading-tight text-white">{getMenuItemName(item, language)}</p>
                      <p className="font-semibold text-amber">${item.price.toFixed(2)}</p>
                    </div>
                    <Link href="/menu" className="rounded-xl bg-white px-3 py-2 text-xs font-semibold text-charcoal transition-colors hover:bg-amber hover:text-white">
                      {pickText(language, 'Order', 'سفارش')}
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <footer className="bg-charcoal py-8 text-center text-sm text-cream/50">
          <p>
            © {new Date().getFullYear()} KimchiPaz · {pickText(language, 'Persian comfort food, built for delivery.', 'غذای ایرانی با کیفیت برای سفارش آنلاین.')}
          </p>
          <p className="mt-2">
            Design and developed by BuildPort Team{' '}
            <a href="https://www.buildport.ca" target="_blank" rel="noreferrer" className="text-amber hover:text-cream">
              www.buildport.ca
            </a>
          </p>
        </footer>
      </main>
    </>
  );
}
