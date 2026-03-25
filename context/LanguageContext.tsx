'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';

export type Language = 'en' | 'fa';

interface LanguageContextValue {
  language: Language;
  dir: 'ltr' | 'rtl';
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>('en');

  useEffect(() => {
    const saved = window.localStorage.getItem('language');
    if (saved === 'en' || saved === 'fa') {
      setLanguage(saved);
    }
  }, []);

  useEffect(() => {
    const dir = language === 'fa' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
    document.documentElement.dir = dir;
    document.body.dataset.language = language;
    window.localStorage.setItem('language', language);
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        dir: language === 'fa' ? 'rtl' : 'ltr',
        setLanguage,
        toggleLanguage: () => setLanguage(current => (current === 'en' ? 'fa' : 'en')),
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
