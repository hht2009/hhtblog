import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getSite, saveSite } from '@/lib/site';
import { saveNotice } from '@/lib/storage';
import type { SiteConfig } from '@/lib/types';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({ ok: true, data: getSite() });
}

export async function PUT(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: '请先登录管理后台' }, { status: 401 });
  }
  try {
    const body = (await req.json()) as Partial<SiteConfig>;
    if (!body || typeof body !== 'object') {
      return NextResponse.json({ ok: false, error: '请求格式错误' }, { status: 400 });
    }
    const current = getSite();
    const asString = (value: unknown, fallback: string) =>
      typeof value === 'string' ? value.trim() : fallback;
    const asLinks = (value: unknown) =>
      Array.isArray(value)
        ? value
            .filter(
              (item): item is { label: string; href: string } =>
                Boolean(item) &&
                typeof item === 'object' &&
                typeof (item as { label?: unknown }).label === 'string' &&
                typeof (item as { href?: unknown }).href === 'string',
            )
            .map((item) => ({ label: item.label.trim(), href: item.href.trim() }))
            .filter((item) => {
              if (!item.label || !item.href) return false;
              // 拒绝 javascript: 等危险协议，仅允许相对路径或 http(s)
              return item.href.startsWith('/') || /^https?:\/\//i.test(item.href);
            })
        : [];

    const site: SiteConfig = {
      name: asString(body.name, current.name) || current.name,
      description: asString(body.description, current.description),
      author: asString(body.author, current.author),
      bio: asString(body.bio, current.bio),
      avatar: asString(body.avatar, current.avatar),
      nav: asLinks(body.nav).length ? asLinks(body.nav) : current.nav,
      social: asLinks(body.social),
      footer: asString(body.footer, current.footer),
      icp: asString(body.icp, current.icp),
      icpLink: asString(body.icpLink, current.icpLink),
      policeRecord: asString(body.policeRecord, current.policeRecord),
      policeLink: asString(body.policeLink, current.policeLink),
    };
    const result = await saveSite(site);
    return NextResponse.json({ ok: true, data: site, notice: saveNotice(result) });
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
