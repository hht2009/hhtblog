import crypto from 'node:crypto';
import type { NextRequest } from 'next/server';

export const AUTH_COOKIE = 'hhtblog_auth';
/** 仅用于本地开发提示；生产环境请务必设置 HHTBLOG_ADMIN_PASSWORD */
export const DEFAULT_PASSWORD = 'hhtblog2026';
const MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000;

function secret(): string {
  return process.env.HHTBLOG_ADMIN_PASSWORD || DEFAULT_PASSWORD;
}

function sign(payload: string): string {
  return crypto.createHmac('sha256', secret()).update(payload).digest('hex');
}

export function createAuthToken(): string {
  const payload = String(Date.now() + MAX_AGE_MS);
  return `${payload}.${sign(payload)}`;
}

export function verifyAuthToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return false;
  const expected = sign(payload);
  if (signature.length !== expected.length) return false;
  if (!crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) return false;
  return Number(payload) > Date.now();
}

export function checkPassword(password: string): boolean {
  return password === secret();
}

export function isAuthorized(req: NextRequest): boolean {
  return verifyAuthToken(req.cookies.get(AUTH_COOKIE)?.value);
}

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: 'lax' as const,
  path: '/',
  maxAge: MAX_AGE_MS / 1000,
};
