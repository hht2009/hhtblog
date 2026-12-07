import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { getAllPosts, getPostBySlug, normalizePostInput, writePost } from '@/lib/posts';
import { saveNotice } from '@/lib/storage';

export const dynamic = 'force-dynamic';

export async function GET(req: NextRequest) {
  // 仅登录用户可见草稿
  return NextResponse.json({ ok: true, data: getAllPosts(isAuthorized(req)) });
}

export async function POST(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: '请先登录管理后台' }, { status: 401 });
  }
  try {
    const post = normalizePostInput(await req.json());
    if (!post) {
      return NextResponse.json({ ok: false, error: '文章数据不完整或标识非法' }, { status: 400 });
    }
    if (getPostBySlug(post.slug, true)) {
      return NextResponse.json({ ok: false, error: '该文章标识已存在' }, { status: 409 });
    }
    const result = await writePost(post);
    return NextResponse.json({ ok: true, data: post, notice: saveNotice(result) });
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
