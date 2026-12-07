import { NextRequest, NextResponse } from 'next/server';
import {
  AUTH_COOKIE,
  AUTH_COOKIE_OPTIONS,
  checkPassword,
  createAuthToken,
  isAuthorized,
} from '@/lib/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  return NextResponse.json({ ok: true, data: { authenticated: isAuthorized(req) } });
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { password?: string };
    if (typeof body.password !== 'string' || !checkPassword(body.password)) {
      return NextResponse.json({ ok: false, error: '密码错误' }, { status: 401 });
    }
    const response = NextResponse.json({ ok: true, data: { authenticated: true } });
    response.cookies.set(AUTH_COOKIE, createAuthToken(), AUTH_COOKIE_OPTIONS);
    return response;
  } catch {
    return NextResponse.json({ ok: false, error: '请求格式错误' }, { status: 400 });
  }
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true, data: null });
  response.cookies.set(AUTH_COOKIE, '', { ...AUTH_COOKIE_OPTIONS, maxAge: 0 });
  return response;
}
