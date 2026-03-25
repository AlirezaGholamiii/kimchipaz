'use client';

import Image from 'next/image';
import { Plus, Minus, Star } from 'lucide-react';
import { MenuItem } from '@/lib/types';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { getMenuItemDescription, getMenuItemName, pickText } from '@/lib/i18n';

interface Props { item: MenuItem; }

export default function MenuCard({ item }: Props) {
  const { items, addItem, removeItem, updateQty } = useCart();
  const { language } = useLanguage();
  const cartItem = items.find(i => i.menuItem.id === item.id);
  const qty      = cartItem?.quantity ?? 0;
  const outOfStock = item.stock === 0;
  const lowStock   = item.stock > 0 && item.stock <= 5;
  const itemName = getMenuItemName(item, language);
  const description = getMenuItemDescription(item, language);

  return (
    <div className={`group bg-white rounded-2xl overflow-hidden border border-surface shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ${outOfStock ? 'opacity-60' : ''}`}>
      
      {/* Image */}
      <div className="relative h-44 bg-surface overflow-hidden">
        {item.image_url ? (
          <Image
            src={item.image_url}
            alt={item.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-300"
            sizes="(max-width: 768px) 100vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🍽️</div>
        )}

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {item.featured && (
            <span className="flex items-center gap-1 bg-amber text-white text-xs px-2 py-1 rounded-full font-medium">
              <Star size={10} fill="white" /> {pickText(language, 'Featured', 'پیشنهادی')}
            </span>
          )}
          {outOfStock && (
            <span className="bg-charcoal text-cream text-xs px-2 py-1 rounded-full font-medium">
              {pickText(language, 'Sold out', 'ناموجود')}
            </span>
          )}
          {lowStock && !outOfStock && (
            <span className="bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
              {pickText(language, `Only ${item.stock} left`, `فقط ${item.stock} عدد باقی مانده`)}
            </span>
          )}
        </div>

        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur text-xs text-muted px-2 py-1 rounded-full font-medium">
          {item.category}
        </div>
      </div>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-display font-semibold text-base text-charcoal leading-tight">{itemName}</h3>
          <span className="font-display font-bold text-amber text-base shrink-0">${item.price.toFixed(2)}</span>
        </div>
        {description && (
          <p className="text-muted text-xs leading-relaxed line-clamp-2 mb-4">{description}</p>
        )}

        {/* Add / Qty controls */}
        {outOfStock ? (
          <button disabled className="w-full py-2 rounded-xl bg-surface text-muted text-sm font-medium cursor-not-allowed">
            {pickText(language, 'Out of stock', 'ناموجود')}
          </button>
        ) : qty === 0 ? (
          <button
            onClick={() => addItem(item)}
            className="w-full py-2 rounded-xl bg-charcoal text-cream text-sm font-medium hover:bg-amber active:scale-95 transition-all"
          >
            {pickText(language, 'Add to cart', 'افزودن به سبد')}
          </button>
        ) : (
          <div className="flex items-center justify-between bg-surface rounded-xl p-1">
            <button
              onClick={() => updateQty(item.id, qty - 1)}
              className="w-9 h-9 rounded-lg bg-white shadow-sm flex items-center justify-center hover:bg-amber hover:text-white active:scale-95 transition-all"
            >
              <Minus size={14} />
            </button>
            <span className="font-display font-bold text-charcoal text-sm">{qty}</span>
            <button
              onClick={() => addItem(item)}
              disabled={qty >= item.stock}
              className="w-9 h-9 rounded-lg bg-charcoal text-white flex items-center justify-center hover:bg-amber active:scale-95 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
            >
              <Plus size={14} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
