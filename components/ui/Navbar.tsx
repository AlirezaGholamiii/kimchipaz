'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBag, UtensilsCrossed, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import LanguageToggle from '@/components/ui/LanguageToggle';
import { pickText } from '@/lib/i18n';

export default function Navbar() {
  const { itemCount } = useCart();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { language } = useLanguage();

  const links = [
    { href: '/',      label: pickText(language, 'Home', 'خانه') },
    { href: '/menu',  label: pickText(language, 'Menu', 'منو') },
  ];

  return (
    <header className="sticky top-0 z-50 bg-cream/90 backdrop-blur-md border-b border-amber-lt">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">

        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 bg-amber rounded-full flex items-center justify-center">
            <UtensilsCrossed size={16} className="text-white" />
          </div>
          <span className="font-display font-bold text-xl text-charcoal group-hover:text-amber">
            Kimchi<span className="text-amber">Paz</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              className={`font-body text-sm font-medium transition-colors ${
                pathname === l.href ? 'text-amber' : 'text-muted hover:text-charcoal'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Cart */}
        <div className="flex items-center gap-3">
          <LanguageToggle />
          <Link
            href="/cart"
            className="relative flex items-center gap-2 bg-charcoal text-cream px-4 py-2 rounded-full text-sm font-medium hover:bg-amber transition-colors"
          >
            <ShoppingBag size={16} />
            <span className="hidden sm:inline">{pickText(language, 'Cart', 'سبد خرید')}</span>
            {itemCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-amber text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-fade-in">
                {itemCount}
              </span>
            )}
          </Link>

          {/* Mobile hamburger */}
          <button
            onClick={() => setOpen(!open)}
            className="md:hidden p-2 rounded-lg hover:bg-surface"
            aria-label={pickText(language, 'Menu', 'منو')}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {open && (
        <div className="md:hidden bg-cream border-b border-amber-lt px-4 py-4 flex flex-col gap-3 animate-fade-in">
          {links.map(l => (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`font-body text-base font-medium py-2 ${
                pathname === l.href ? 'text-amber' : 'text-charcoal'
              }`}
            >
              {l.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
