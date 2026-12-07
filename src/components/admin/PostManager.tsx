'use client';

import Link from 'next/link';
import { useEffect, useMemo, useState } from 'react';
import { api } from '@/lib/client-api';
import type { Post } from '@/lib/types';

export default function PostManager({
  onEdit,
  onCreate,
}: {
  onEdit: (post: Post) => void;
  onCreate: () => void;
}) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [keyword, setKeyword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function load() {
    try {
      setPosts(await api.listPosts());
      setError('');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '加载文章失败');
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const filtered = useMemo(() => {
    const query = keyword.trim().toLowerCase();
    if (!query) return posts;
    return posts.filter((post) =>
      [post.title, post.slug, post.tags.join(' '), post.categories.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(query),
    );
  }, [posts, keyword]);

  async function remove(post: Post) {
    if (!window.confirm(`确定删除《${post.title}》吗？此操作不可撤销。`)) return;
    try {
      const result = await api.deletePost(post.slug);
      setNotice(result.notice || '文章已删除');
      await load();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '删除失败');
    }
  }

  return (
    <div>
      <div className="section-heading">
        <div className="search-box" style={{ maxWidth: 420, flex: 1 }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.6-3.6" />
          </svg>
          <input
            type="search"
            value={keyword}
            onChange={(event) => setKeyword(event.target.value)}
            placeholder="筛选文章…"
            aria-label="筛选文章"
          />
        </div>
        <button type="button" className="btn btn-primary" onClick={onCreate}>
          + 新建
        </button>
      </div>

      {error ? <div className="notice notice-error">{error}</div> : null}
      {notice ? <div className="notice notice-success">{notice}</div> : null}

      {filtered.length > 0 ? (
        filtered.map((post) => (
          <div key={post.slug} className="admin-post-row">
            <div className="admin-post-info">
              <h3>
                {post.title}{' '}
                {post.draft ? <span className="badge badge-draft">草稿</span> : null}
              </h3>
              <p>
                {post.date} · /{post.slug} · {post.tags.length ? post.tags.map((tag) => `#${tag}`).join(' ') : '无标签'}
              </p>
            </div>
            <div className="admin-post-actions">
              <Link href={`/post/${post.slug}`} className="btn btn-sm" title="查看文章">
                查看
              </Link>
              <button type="button" className="btn btn-sm" onClick={() => onEdit(post)}>
                编辑
              </button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => void remove(post)}>
                删除
              </button>
            </div>
          </div>
        ))
      ) : (
        <div className="empty-state">
          <h3>{keyword ? '没有匹配的文章' : '还没有文章'}</h3>
          <p>{keyword ? '换个关键词试试。' : '点击「新建」开始写作。'}</p>
          {!keyword ? (
            <button type="button" className="btn btn-primary" onClick={onCreate}>
              写第一篇
            </button>
          ) : null}
        </div>
      )}
    </div>
  );
}
