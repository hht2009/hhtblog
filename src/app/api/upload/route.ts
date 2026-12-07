import { randomUUID } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { persistImage, saveNotice } from '@/lib/storage';

export const dynamic = 'force-dynamic';

/** 仅允许常见位图格式，拒绝 SVG 以避免脚本注入风险 */
const ALLOWED_TYPES: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/gif': '.gif',
  'image/webp': '.webp',
};
const MAX_SIZE = 5 * 1024 * 1024;

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: '请先登录管理后台' }, { status: 401 });
  }
  try {
    const form = await req.formData();
    const file = form.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: '未收到图片文件' }, { status: 400 });
    }
    const extension = ALLOWED_TYPES[file.type];
    if (!extension) {
      return NextResponse.json(
        { ok: false, error: '仅支持 PNG、JPG、GIF、WebP 图片' },
        { status: 400 },
      );
    }
    if (file.size > MAX_SIZE) {
      return NextResponse.json({ ok: false, error: '图片不能超过 5MB' }, { status: 400 });
    }

    const fileName = `${Date.now()}-${randomUUID().slice(0, 8)}${extension}`;
    const buffer = Buffer.from(await file.arrayBuffer());
    const result = await persistImage(fileName, buffer, `上传图片 ${fileName}`);
    return NextResponse.json({
      ok: true,
      data: { url: result.url },
      notice: saveNotice(result),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : '上传失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
