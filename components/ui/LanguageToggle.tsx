'use client';

import { useLanguage } from '@/context/LanguageContext';

export default function LanguageToggle() {
  const { language, toggleLanguage } = useLanguage();

  return (
    <button
      onClick={toggleLanguage}
      className="inline-flex items-center gap-2 rounded-full border border-amber/20 bg-white/80 px-3 py-2 text-xs font-semibold text-charcoal shadow-sm transition-colors hover:border-amber hover:text-amber"
      aria-label="Toggle language"
    >
      <span className={language === 'fa' ? 'font-semibold text-amber' : 'text-muted'}>فا</span>
      <span className="text-muted">/</span>
      <span className={language === 'en' ? 'font-semibold text-amber' : 'text-muted'}>EN</span>
    </button>
  );
}
