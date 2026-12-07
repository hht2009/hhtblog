import { NextRequest, NextResponse } from 'next/server';
import { isAuthorized } from '@/lib/auth';
import { deletePost, getPostBySlug, normalizePostInput, writePost } from '@/lib/posts';
import { saveNotice } from '@/lib/storage';

export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ slug: string }> };

export async function GET(req: NextRequest, { params }: Context) {
  const { slug } = await params;
  const post = getPostBySlug(slug, true);
  // 草稿仅对登录用户可见，避免未发布内容通过公开接口泄露
  if (!post || (post.draft && !isAuthorized(req))) {
    return NextResponse.json({ ok: false, error: '文章不存在' }, { status: 404 });
  }
  return NextResponse.json({ ok: true, data: post });
}

export async function PUT(req: NextRequest, { params }: Context) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: '请先登录管理后台' }, { status: 401 });
  }
  const { slug } = await params;
  try {
    const post = normalizePostInput(await req.json());
    if (!post) return NextResponse.json({ ok: false, error: '文章数据不完整或标识非法' }, { status: 400 });
    if (post.slug !== slug) {
      return NextResponse.json({ ok: false, error: '文章标识与路径不一致' }, { status: 400 });
    }
    if (!getPostBySlug(slug, true)) {
      return NextResponse.json({ ok: false, error: '文章不存在' }, { status: 404 });
    }
    const result = await writePost(post);
    return NextResponse.json({ ok: true, data: post, notice: saveNotice(result) });
  } catch (error) {
    const message = error instanceof Error ? error.message : '保存失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Context) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ ok: false, error: '请先登录管理后台' }, { status: 401 });
  }
  const { slug } = await params;
  try {
    const result = await deletePost(slug);
    return NextResponse.json({ ok: true, data: null, notice: saveNotice(result) });
  } catch (error) {
    const message = error instanceof Error ? error.message : '删除失败';
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
