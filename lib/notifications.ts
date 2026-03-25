import { createOtp } from '@/lib/admin-auth';

export function getNotificationCapabilities() {
  return {
    email: Boolean(process.env.RESEND_API_KEY && process.env.ADMIN_EMAIL && process.env.NOTIFY_FROM_EMAIL),
    sms: Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
      process.env.TWILIO_AUTH_TOKEN &&
      process.env.TWILIO_FROM_PHONE
    ),
  };
}

async function sendEmail(subject: string, html: string, text: string) {
  if (!process.env.RESEND_API_KEY || !process.env.ADMIN_EMAIL || !process.env.NOTIFY_FROM_EMAIL) {
    return { ok: false, reason: 'email_not_configured' as const };
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: process.env.NOTIFY_FROM_EMAIL,
      to: [process.env.ADMIN_EMAIL],
      subject,
      html,
      text,
    }),
  });

  return { ok: res.ok, reason: res.ok ? null : 'email_failed' as const };
}

async function sendSms(to: string | null | undefined, body: string) {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_PHONE;

  if (!sid || !token || !from || !to) {
    return { ok: false, reason: 'sms_not_configured' as const };
  }

  const auth = Buffer.from(`${sid}:${token}`).toString('base64');
  const params = new URLSearchParams({ From: from, To: to, Body: body });

  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: params.toString(),
  });

  return { ok: res.ok, reason: res.ok ? null : 'sms_failed' as const };
}

export async function sendAdminOrderNotification(input: {
  orderId: string;
  customerName: string;
  phone: string;
  total: number;
  items: Array<{ item_name: string; quantity: number }>;
}) {
  const shortId = input.orderId.slice(0, 8).toUpperCase();
  const itemLine = input.items.map(item => `${item.quantity}x ${item.item_name}`).join(', ');

  const subject = `New order #${shortId}`;
  const text = `New order #${shortId}\nCustomer: ${input.customerName}\nPhone: ${input.phone}\nTotal: $${input.total.toFixed(2)}\nItems: ${itemLine}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6">
      <h2>New order #${shortId}</h2>
      <p><strong>Customer:</strong> ${input.customerName}</p>
      <p><strong>Phone:</strong> ${input.phone}</p>
      <p><strong>Total:</strong> $${input.total.toFixed(2)}</p>
      <p><strong>Items:</strong> ${itemLine}</p>
    </div>
  `;

  const [email, sms] = await Promise.all([sendEmail(subject, html, text), sendSms(process.env.ADMIN_PHONE, text)]);
  return { email, sms };
}

function getStatusMessage(status: 'new' | 'preparing' | 'delivered' | 'cancelled') {
  switch (status) {
    case 'new':
      return 'Your order has been received and is waiting for confirmation.';
    case 'preparing':
      return 'Your order is now being prepared in the kitchen.';
    case 'delivered':
      return 'Your order has been marked as delivered. Enjoy your meal.';
    case 'cancelled':
      return 'Your order has been cancelled. Please contact the restaurant if you have questions.';
    default:
      return 'Your order status has been updated.';
  }
}

export async function sendCustomerOrderStatusNotification(input: {
  orderId: string;
  customerName: string;
  phone: string;
  status: 'new' | 'preparing' | 'delivered' | 'cancelled';
}) {
  const shortId = input.orderId.slice(0, 8).toUpperCase();
  const text = `Hello ${input.customerName}, order #${shortId}: ${getStatusMessage(input.status)}`;
  const sms = await sendSms(input.phone, text);
  return { sms };
}

export async function sendAdminResetOtp() {
  const otp = createOtp();
  const subject = `Your admin reset code: ${otp}`;
  const text = `Your admin password reset code is ${otp}. It expires in 10 minutes.`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6">
      <h2>Admin password reset</h2>
      <p>Your one-time code is <strong style="font-size: 24px">${otp}</strong>.</p>
      <p>This code expires in 10 minutes.</p>
    </div>
  `;

  const [email, sms] = await Promise.all([
    sendEmail(subject, html, text),
    sendSms(process.env.ADMIN_PHONE, `Admin reset code: ${otp}. Expires in 10 minutes.`),
  ]);

  return { otp, email, sms };
}
