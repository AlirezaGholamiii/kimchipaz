'use client';

import { useState } from 'react';
import { Loader2, Lock, Mail, ShieldCheck } from 'lucide-react';

type Mode = 'login' | 'request-reset' | 'reset';

export default function AdminAuthGate() {
  const [mode, setMode] = useState<Mode>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function login() {
    setLoading(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/admin/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? 'Login failed');
      return;
    }

    window.location.reload();
  }

  async function requestReset() {
    setLoading(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/admin/auth/request-reset', { method: 'POST' });
    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? 'Unable to send reset code');
      return;
    }

    setMessage(data.message);
    setMode('reset');
  }

  async function resetPassword() {
    setLoading(true);
    setError('');
    setMessage('');

    const res = await fetch('/api/admin/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ otp, password: newPassword }),
    });

    const data = await res.json();
    setLoading(false);

    if (!res.ok) {
      setError(data.error ?? 'Unable to reset password');
      return;
    }

    window.location.reload();
  }

  return (
    <div className="min-h-screen bg-[#111111] text-white">
      <div className="mx-auto flex min-h-screen max-w-5xl items-center px-4 py-10">
        <div className="grid w-full overflow-hidden rounded-[2rem] border border-white/10 bg-[#161616] shadow-2xl lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative overflow-hidden bg-[radial-gradient(circle_at_top_left,_rgba(201,140,52,0.35),_transparent_36%),linear-gradient(135deg,#24180d_0%,#111111_70%)] p-8 md:p-10">
            <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-amber/20 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[0.25em] text-amber">
              <ShieldCheck size={14} />
              Protected Admin
            </div>
            <h1 className="font-display text-4xl font-bold leading-tight text-white md:text-5xl">
              Persian kitchen control room
            </h1>
            <p className="mt-4 max-w-md text-sm leading-7 text-white/65">
              The admin area now requires a password. Reset uses one-time codes delivered through the configured admin email or SMS channel.
            </p>
          </div>

          <div className="p-8 md:p-10">
            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold text-white">
                {mode === 'login' ? 'Admin sign in' : mode === 'request-reset' ? 'Reset access' : 'Enter reset code'}
              </h2>
              <p className="mt-2 text-sm text-white/45">
                {mode === 'login'
                  ? 'Use the admin email and password configured for this app.'
                  : 'A one-time code will be sent to the configured admin contact.'}
              </p>
            </div>

            <div className="space-y-4">
              {mode === 'login' && (
                <>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Email</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <Mail size={16} className="text-white/35" />
                      <input
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        type="email"
                        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                        placeholder="admin@example.com"
                      />
                    </div>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Password</span>
                    <div className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
                      <Lock size={16} className="text-white/35" />
                      <input
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        type="password"
                        className="w-full bg-transparent text-sm text-white outline-none placeholder:text-white/20"
                        placeholder="••••••••"
                      />
                    </div>
                  </label>
                  <button
                    onClick={login}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-dark disabled:opacity-60"
                  >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Sign in
                  </button>
                  <button onClick={() => setMode('request-reset')} className="text-sm text-amber transition-opacity hover:opacity-80">
                    Forgot password?
                  </button>
                </>
              )}

              {mode === 'request-reset' && (
                <>
                  <button
                    onClick={requestReset}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-dark disabled:opacity-60"
                  >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Send one-time code
                  </button>
                  <button onClick={() => setMode('login')} className="text-sm text-white/45 transition-opacity hover:text-white/70">
                    Back to sign in
                  </button>
                </>
              )}

              {mode === 'reset' && (
                <>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-white/40">Reset code</span>
                    <input
                      value={otp}
                      onChange={e => setOtp(e.target.value)}
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/20"
                      placeholder="6-digit code"
                    />
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-[0.2em] text-white/40">New password</span>
                    <input
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      type="password"
                      className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white outline-none placeholder:text-white/20"
                      placeholder="Choose a new password"
                    />
                  </label>
                  <button
                    onClick={resetPassword}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-amber px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-amber-dark disabled:opacity-60"
                  >
                    {loading ? <Loader2 size={16} className="animate-spin" /> : null}
                    Save new password
                  </button>
                </>
              )}
            </div>

            {message && <p className="mt-5 rounded-2xl border border-green-500/20 bg-green-500/10 px-4 py-3 text-sm text-green-300">{message}</p>}
            {error && <p className="mt-5 rounded-2xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">{error}</p>}
          </div>
        </div>
      </div>
    </div>
  );
}
