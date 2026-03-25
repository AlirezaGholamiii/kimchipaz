import { Language } from '@/context/LanguageContext';
import { MenuItem } from '@/lib/types';

export function pickText(language: Language, en: string, fa: string) {
  return language === 'fa' ? fa : en;
}

export function getMenuItemName(item: MenuItem, language: Language) {
  return language === 'fa' ? item.name_fa || item.name : item.name;
}

export function getMenuItemDescription(item: MenuItem, language: Language) {
  if (language === 'fa') return item.description_fa || item.description;
  return item.description;
}
