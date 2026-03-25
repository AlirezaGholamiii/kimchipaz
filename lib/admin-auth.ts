import { createHmac, randomBytes, scryptSync, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { NextRequest } from 'next/server';

const SESSION_COOKIE = 'admin_session';
const PASSWORD_PREFIX = 'scrypt';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7;

function getSessionSecret() {
  return process.env.ADMIN_SESSION_SECRET ?? process.env.ADMIN_SECRET ?? 'change-me';
}

export function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${PASSWORD_PREFIX}:${salt}:${hash}`;
}

export function verifyPassword(password: string, storedHash: string) {
  const [prefix, salt, hash] = storedHash.split(':');
  if (prefix !== PASSWORD_PREFIX || !salt || !hash) return false;

  const passwordHash = scryptSync(password, salt, 64);
  const storedBuffer = Buffer.from(hash, 'hex');

  if (passwordHash.length !== storedBuffer.length) return false;
  return timingSafeEqual(passwordHash, storedBuffer);
}

export function createOtp() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function hashOtp(otp: string) {
  return createHmac('sha256', getSessionSecret()).update(otp).digest('hex');
}

function signSession(payload: string) {
  return createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
}

export function createSessionToken(adminId: string) {
  const expiresAt = Date.now() + SESSION_TTL_MS;
  const nonce = randomBytes(12).toString('hex');
  const payload = `${adminId}.${expiresAt}.${nonce}`;
  const signature = signSession(payload);
  return `${payload}.${signature}`;
}

export function parseSessionToken(token?: string | null) {
  if (!token) return null;

  const parts = token.split('.');
  if (parts.length !== 4) return null;

  const [adminId, expiresAt, nonce, signature] = parts;
  const payload = `${adminId}.${expiresAt}.${nonce}`;
  const expected = signSession(payload);

  const sigBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (sigBuffer.length !== expectedBuffer.length || !timingSafeEqual(sigBuffer, expectedBuffer)) {
    return null;
  }

  if (Number(expiresAt) < Date.now()) return null;
  return { adminId, expiresAt: Number(expiresAt) };
}

export async function getAdminSession() {
  const cookieStore = await cookies();
  return parseSessionToken(cookieStore.get(SESSION_COOKIE)?.value);
}

export function getAdminSessionFromRequest(req: NextRequest) {
  return parseSessionToken(req.cookies.get(SESSION_COOKIE)?.value);
}

export function getAdminSessionCookie(token: string) {
  return {
    name: SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_MS / 1000,
  };
}

export function getClearedAdminSessionCookie() {
  return {
    name: SESSION_COOKIE,
    value: '',
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  };
}
