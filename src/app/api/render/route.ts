import { NextRequest, NextResponse } from 'next/server';
import { renderMarkdown } from '@/lib/markdown';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as { content?: unknown };
    const { html } = await renderMarkdown(typeof body.content === 'string' ? body.content : '');
    return NextResponse.json({ ok: true, data: { html } });
  } catch (error) {
    const message = error instanceof Error ? error.message : '渲染失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
