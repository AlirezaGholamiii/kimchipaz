'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { CheckCircle, MessageCircle, ArrowRight } from 'lucide-react';
import Navbar from '@/components/ui/Navbar';
import { Suspense } from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { pickText } from '@/lib/i18n';

const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '15551234567';

function ConfirmationContent() {
  const { language } = useLanguage();
  const params  = useSearchParams();
  const orderId = params.get('id') ?? '';
  const phone   = params.get('phone') ?? '';
  const name    = params.get('name') ?? 'there';
  const total   = params.get('total') ?? '0.00';
  const shortId = orderId.slice(0, 8).toUpperCase();

  const waMessage = encodeURIComponent(
    `Hi! I just placed order #${shortId} for $${total}. Please confirm my order. Thank you! 🍽️`
  );
  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${waMessage}`;

  return (
    <>
      <Navbar />
      <main className="max-w-lg mx-auto px-4 py-16 text-center animate-fade-up">
        {/* Success icon */}
        <div className="w-24 h-24 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={48} className="text-green-500" strokeWidth={1.5} />
        </div>

        <h1 className="font-display text-4xl font-bold text-charcoal mb-2">
          {pickText(language, 'Order placed!', 'سفارش شما ثبت شد!')}
        </h1>
        <p className="text-muted text-lg mb-8">
          {pickText(language, `Thanks ${name.split(' ')[0]}! We'll start preparing your food shortly.`, `${name.split(' ')[0]} عزیز، سفارش شما به زودی آماده می شود.`)}
        </p>

        {/* Order card */}
        <div className="bg-white rounded-2xl border border-surface p-6 mb-6 text-left space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">{pickText(language, 'Order ID', 'شماره سفارش')}</span>
            <span className="font-mono font-bold text-charcoal bg-surface px-3 py-1 rounded-lg text-sm">
              #{shortId}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">{pickText(language, 'Total', 'مجموع')}</span>
            <span className="font-display font-bold text-amber text-lg">${total}</span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">{pickText(language, 'Status', 'وضعیت')}</span>
            <span className="flex items-center gap-2 text-sm font-medium text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
              <span className="w-2 h-2 rounded-full bg-orange-400 animate-pulse-dot inline-block" />
              {pickText(language, 'New, being confirmed', 'جدید، در حال بررسی')}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-muted text-sm">{pickText(language, 'Est. delivery', 'زمان تقریبی ارسال')}</span>
            <span className="text-charcoal text-sm font-medium">{pickText(language, '25 – 40 minutes', '۲۵ تا ۴۰ دقیقه')}</span>
          </div>
        </div>

        {/* WhatsApp CTA */}
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-3 w-full py-4 bg-[#25D366] text-white rounded-2xl font-semibold text-base hover:bg-[#1da851] active:scale-95 transition-all shadow-lg shadow-green-500/20 mb-4"
        >
          <MessageCircle size={20} />
          {pickText(language, 'Confirm via WhatsApp', 'تایید در واتساپ')}
        </a>

        <p className="text-muted text-xs mb-8">
          {pickText(language, 'Tap above to send a WhatsApp message to confirm your order. We will reply with live updates.', 'برای تایید سفارش، پیام واتساپ ارسال کنید. وضعیت سفارش برای شما اطلاع رسانی می شود.')}
        </p>

        <Link
          href="/menu"
          className="inline-flex items-center gap-2 text-amber font-semibold hover:gap-3 transition-all"
        >
          {pickText(language, 'Back to menu', 'بازگشت به منو')} <ArrowRight size={16} className={language === 'fa' ? 'rtl-flip' : ''} />
        </Link>
      </main>
    </>
  );
}

export default function ConfirmationPage() {
  return (
    <Suspense fallback={<div className="h-screen flex items-center justify-center text-muted">Loading…</div>}>
      <ConfirmationContent />
    </Suspense>
  );
}
