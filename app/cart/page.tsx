'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Loader2 } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { useCart } from '@/context/CartContext';
import { useLanguage } from '@/context/LanguageContext';
import { CheckoutForm } from '@/lib/types';
import { getMenuItemName, pickText } from '@/lib/i18n';

const DELIVERY_FEE = 3.99;
const FREE_DELIVERY_THRESHOLD = 30;

export default function CartPage() {
  const router = useRouter();
  const { items, removeItem, updateQty, clearCart, total } = useCart();
  const { language } = useLanguage();
  const [form, setForm]       = useState<CheckoutForm>({ name: '', phone: '', address: '', notes: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');

  const delivery    = total >= FREE_DELIVERY_THRESHOLD ? 0 : DELIVERY_FEE;
  const orderTotal  = total + delivery;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          total: orderTotal,
          items: items.map(i => ({
            menu_item_id: i.menuItem.id,
            item_name:    i.menuItem.name,
            item_price:   i.menuItem.price,
            quantity:     i.quantity,
          })),
        }),
      });

      if (!res.ok) {
        const d = await res.json();
        throw new Error(d.error ?? 'Failed to place order');
      }

      const { orderId } = await res.json();
      clearCart();
      router.push(`/order-confirmation?id=${orderId}&phone=${encodeURIComponent(form.phone)}&name=${encodeURIComponent(form.name)}&total=${orderTotal.toFixed(2)}`);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <div className="max-w-md mx-auto px-4 py-24 text-center animate-fade-up">
          <div className="w-20 h-20 bg-surface rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={32} className="text-muted" />
          </div>
          <h1 className="font-display text-3xl font-bold text-charcoal mb-2">{pickText(language, 'Your cart is empty', 'سبد خرید شما خالی است')}</h1>
          <p className="text-muted mb-8">{pickText(language, 'Add some delicious items from our menu.', 'از منوی ما چند غذای خوشمزه انتخاب کنید.')}</p>
          <Link
            href="/menu"
            className="inline-flex items-center gap-2 bg-amber text-white px-6 py-3 rounded-full font-semibold hover:bg-amber-dark active:scale-95 transition-all"
          >
            {pickText(language, 'Browse menu', 'مشاهده منو')} <ArrowRight size={16} className={language === 'fa' ? 'rtl-flip' : ''} />
          </Link>
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <main className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="font-display text-4xl font-bold text-charcoal mb-8 animate-fade-up">{pickText(language, 'Your order', 'سفارش شما')}</h1>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">

          {/* ── Cart Items ── */}
          <div className="lg:col-span-3 space-y-3">
            {items.map((ci, i) => (
              <div key={ci.menuItem.id} className="flex gap-4 bg-white p-4 rounded-2xl border border-surface animate-fade-up" style={{ animationDelay: `${i * 0.05}s` }}>
                <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-surface shrink-0">
                  {ci.menuItem.image_url
                    ? <Image src={ci.menuItem.image_url} alt={ci.menuItem.name} fill className="object-cover" />
                    : <div className="w-full h-full flex items-center justify-center text-2xl">🍽️</div>
                  }
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display font-semibold text-charcoal leading-tight">{getMenuItemName(ci.menuItem, language)}</h3>
                    <button onClick={() => removeItem(ci.menuItem.id)} className="text-muted hover:text-red-500 transition-colors shrink-0">
                      <Trash2 size={15} />
                    </button>
                  </div>
                  <p className="text-amber font-bold mt-1">${(ci.menuItem.price * ci.quantity).toFixed(2)}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <button
                      onClick={() => updateQty(ci.menuItem.id, ci.quantity - 1)}
                      className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center hover:bg-amber hover:text-white transition-all"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="text-sm font-bold w-5 text-center">{ci.quantity}</span>
                    <button
                      onClick={() => updateQty(ci.menuItem.id, ci.quantity + 1)}
                      disabled={ci.quantity >= ci.menuItem.stock}
                      className="w-7 h-7 rounded-lg bg-surface flex items-center justify-center hover:bg-amber hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                    >
                      <Plus size={12} />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* ── Checkout Form + Summary ── */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-surface p-6 sticky top-24">
              <h2 className="font-display font-bold text-xl text-charcoal mb-5">{pickText(language, 'Delivery details', 'اطلاعات ارسال')}</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                {[
                  { name: 'name',    placeholder: pickText(language, 'Full name', 'نام و نام خانوادگی'),     type: 'text' },
                  { name: 'phone',   placeholder: pickText(language, 'Phone number', 'شماره تماس'),  type: 'tel' },
                  { name: 'address', placeholder: pickText(language, 'Delivery address', 'آدرس تحویل'), type: 'text' },
                ].map(f => (
                  <input
                    key={f.name}
                    name={f.name}
                    type={f.type}
                    placeholder={f.placeholder}
                    required
                    value={form[f.name as keyof CheckoutForm]}
                    onChange={handleChange}
                    className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl text-sm focus:outline-none focus:border-amber transition-colors"
                  />
                ))}
                <textarea
                  name="notes"
                  placeholder={pickText(language, 'Special instructions (optional)', 'توضیحات سفارش (اختیاری)')}
                  value={form.notes}
                  onChange={handleChange}
                  rows={2}
                  className="w-full px-4 py-3 bg-surface border border-transparent rounded-xl text-sm focus:outline-none focus:border-amber resize-none transition-colors"
                />

                {/* Price breakdown */}
                <div className="border-t border-surface pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-muted">
                    <span>{pickText(language, 'Subtotal', 'جمع غذا')}</span><span>${total.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-muted">
                    <span>{pickText(language, 'Delivery', 'هزینه ارسال')}</span>
                    <span>{delivery === 0 ? <span className="text-green-600 font-medium">{pickText(language, 'Free', 'رایگان')}</span> : `$${delivery.toFixed(2)}`}</span>
                  </div>
                  {total < FREE_DELIVERY_THRESHOLD && (
                    <p className="text-xs text-amber">
                      {pickText(language, `Add $${(FREE_DELIVERY_THRESHOLD - total).toFixed(2)} more for free delivery`, `برای ارسال رایگان ${ (FREE_DELIVERY_THRESHOLD - total).toFixed(2)} دلار دیگر اضافه کنید`)}
                    </p>
                  )}
                  <div className="flex justify-between font-bold text-charcoal text-base pt-1 border-t border-surface">
                    <span>{pickText(language, 'Total', 'مجموع')}</span><span>${orderTotal.toFixed(2)}</span>
                  </div>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3.5 bg-charcoal text-cream rounded-xl font-semibold hover:bg-amber active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                >
                  {loading ? <><Loader2 size={16} className="animate-spin" /> {pickText(language, 'Placing order…', 'در حال ثبت سفارش…')}</> : pickText(language, 'Place order', 'ثبت سفارش')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
