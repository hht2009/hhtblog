'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import type { Post } from '@/lib/types';
import SearchBox from './SearchBox';

/** 将文本中的关键词包裹高亮标记（不解析 HTML，避免注入） */
function Highlight({ text, keyword }: { text: string; keyword: string }) {
  const query = keyword.trim();
  if (!query) return <>{text}</>;
  const lower = text.toLowerCase();
  const lowerQuery = query.toLowerCase();
  const parts: React.ReactNode[] = [];
  let cursor = 0;
  let found = lower.indexOf(lowerQuery);
  while (found !== -1) {
    if (found > cursor) parts.push(text.slice(cursor, found));
    parts.push(
      <mark className="search-result-mark" key={`${found}-${parts.length}`}>
        {text.slice(found, found + query.length)}
      </mark>,
    );
    cursor = found + query.length;
    found = lower.indexOf(lowerQuery, cursor);
  }
  if (cursor < text.length) parts.push(text.slice(cursor));
  return <>{parts}</>;
}

export default function SearchClient({
  initialQuery,
  posts,
}: {
  initialQuery: string;
  posts: Post[];
}) {
  const [query, setQuery] = useState(initialQuery);
  const router = useRouter();

  // 输入停顿后同步到 URL，便于分享与浏览器前进后退
  useEffect(() => {
    if (query.trim() === initialQuery.trim()) return;
    const timer = setTimeout(() => {
      const target = query.trim() ? `/search?q=${encodeURIComponent(query.trim())}` : '/search';
      router.replace(target, { scroll: false });
    }, 350);
    return () => clearTimeout(timer);
  }, [query, initialQuery, router]);

  const results = useMemo(() => {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return [];
    return posts.filter((post) =>
      [post.title, post.summary, post.content, post.tags.join(' '), post.categories.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(keyword),
    );
  }, [query, posts]);

  const keyword = query.trim();

  return (
    <>
      <SearchBox value={query} onValueChange={setQuery} />
      <div style={{ marginTop: '1.5rem' }}>
        {!keyword ? (
          <div className="empty-state">
            <h3>开始搜索</h3>
            <p>输入关键词，支持标题、正文与标签。也可在任意页面按 Ctrl/⌘ + K 快速搜索。</p>
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="muted" style={{ marginBottom: '1rem' }}>
              找到 <strong className="gradient-text">{results.length}</strong> 篇相关文章
            </p>
            <div className="post-list">
              {results.map((post) => (
                <article key={post.slug} className="post-item fade-in-up">
                  <a href={`/post/${post.slug}`}>
                    <div className="post-meta">
                      <time dateTime={post.date}>{post.date}</time>
                      <span className="dot">约 {post.readingMinutes} 分钟</span>
                    </div>
                    <h2 className="post-title">
                      <Highlight text={post.title} keyword={keyword} />
                    </h2>
                    <p className="post-summary">
                      <Highlight text={post.summary} keyword={keyword} />
                    </p>
                  </a>
                </article>
              ))}
            </div>
          </>
        ) : (
          <div className="empty-state">
            <h3>没有找到相关内容</h3>
            <p>换个关键词试试，或者去归档里逛逛。</p>
          </div>
        )}
      </div>
    </>
  );
}
