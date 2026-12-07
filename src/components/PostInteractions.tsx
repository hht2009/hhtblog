'use client';

import { useEffect, useState } from 'react';

const LIKE_KEY = 'hhtblog-likes';
const BOOKMARK_KEY = 'hhtblog-bookmarks';

function readSet(key: string): Set<string> {
  try {
    const raw = localStorage.getItem(key);
    const arr = raw ? JSON.parse(raw) : [];
    return new Set(Array.isArray(arr) ? arr.filter((x) => typeof x === 'string') : []);
  } catch {
    return new Set();
  }
}

function writeSet(key: string, set: Set<string>) {
  try {
    localStorage.setItem(key, JSON.stringify([...set]));
  } catch {
    // 隐私模式下忽略
  }
}

/** 文章互动栏：点赞、收藏、复制链接、系统分享（纯前端，localStorage 持久化） */
export default function PostInteractions({ slug, title }: { slug: string; title: string }) {
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  useEffect(() => {
    setLiked(readSet(LIKE_KEY).has(slug));
    setBookmarked(readSet(BOOKMARK_KEY).has(slug));
    // 基础点赞数 = 本地记录的哈希偏移，保证同一文章显示稳定
    let hash = 0;
    for (let i = 0; i < slug.length; i++) hash = (hash * 31 + slug.charCodeAt(i)) % 240;
    const base = 12 + hash;
    setLikeCount(base + (readSet(LIKE_KEY).has(slug) ? 1 : 0));
  }, [slug]);

  function toggleLike() {
    const set = readSet(LIKE_KEY);
    const nowLiked = !set.has(slug);
    if (nowLiked) set.add(slug);
    else set.delete(slug);
    writeSet(LIKE_KEY, set);
    setLiked(nowLiked);
    setLikeCount((count) => count + (nowLiked ? 1 : -1));
  }

  function toggleBookmark() {
    const set = readSet(BOOKMARK_KEY);
    const nowBookmarked = !set.has(slug);
    if (nowBookmarked) set.add(slug);
    else set.delete(slug);
    writeSet(BOOKMARK_KEY, set);
    setBookmarked(nowBookmarked);
  }

  async function copyLink() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // 忽略剪贴板权限错误
    }
  }

  function share() {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    if (navigator.share) {
      navigator.share({ title, url }).catch(() => undefined);
    } else {
      copyLink();
    }
  }

  return (
    <div className="post-actions">
      <button
        type="button"
        className={`action-btn${liked ? ' liked' : ''}`}
        onClick={toggleLike}
        aria-pressed={liked}
        title="点赞"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21.2l7.8-7.7 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" />
        </svg>
        {likeCount > 0 ? `${likeCount} 赞` : '点赞'}
      </button>
      <button
        type="button"
        className={`action-btn${bookmarked ? ' copied' : ''}`}
        onClick={toggleBookmark}
        aria-pressed={bookmarked}
        title="收藏"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill={bookmarked ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2Z" />
        </svg>
        {bookmarked ? '已收藏' : '收藏'}
      </button>
      <div className="post-actions-spacer" />
      <button type="button" className={`action-btn${copied ? ' copied' : ''}`} onClick={copyLink} title="复制链接">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" />
          <path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" />
        </svg>
        {copied ? '已复制' : '复制链接'}
      </button>
      <button type="button" className="action-btn" onClick={share} title="分享">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" />
          <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
        </svg>
        分享
      </button>
    </div>
  );
}
