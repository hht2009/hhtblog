import Link from 'next/link';
import type { PostMeta } from '@/lib/types';

export default function PostCard({ post, index }: { post: PostMeta; index?: number }) {
  return (
    <article className="post-item fade-in-up">
      <Link href={`/post/${post.slug}`}>
        <div className="post-meta">
          <time dateTime={post.date}>{post.date}</time>
          {post.categories.length > 0 ? <span className="dot">{post.categories.join(' · ')}</span> : null}
          <span className="dot">约 {post.readingMinutes} 分钟</span>
          {post.draft ? <span className="dot">草稿</span> : null}
        </div>
        <h2 className="post-title">{post.title}</h2>
        <p className="post-summary">{post.summary}</p>
      </Link>
      {post.tags.length > 0 ? (
        <div className="post-tags">
          {post.tags.map((tag) => (
            <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`} className="tag">
              #{tag}
            </Link>
          ))}
        </div>
      ) : null}
      <span className="post-arrow" aria-hidden="true">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </article>
  );
}
