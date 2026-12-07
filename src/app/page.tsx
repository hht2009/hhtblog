import type { Metadata } from 'next';
import Link from 'next/link';
import Pager from '@/components/Pager';
import PostCard from '@/components/PostCard';
import { getPostMetaList, getSiteStats } from '@/lib/posts';
import { getSite } from '@/lib/site';

const PAGE_SIZE = 6;

export const dynamic = 'force-dynamic';

/** 大数字紧凑显示：超过一万转为「万」 */
function compactNumber(value: number): string {
  if (value >= 10000) return `${(value / 10000).toFixed(1)}万`;
  return String(value);
}

export default function HomePage() {
  const site = getSite();
  const posts = getPostMetaList();
  const stats = getSiteStats();
  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));

  const featured = posts[0];
  const listPosts = featured ? posts.slice(1, PAGE_SIZE + 1) : posts;

  const statsItems = [
    { num: compactNumber(stats.posts), label: '篇文章' },
    { num: compactNumber(stats.words), label: '字数' },
    { num: compactNumber(stats.tags), label: '个标签' },
    { num: compactNumber(stats.days), label: '天沉淀' },
  ];

  return (
    <div className="container section">
      <section className="hero">
        <div className="hero-inner">
          <span className="hero-badge fade-in-up">
            <span className="pulse" />
            用 Markdown 书写，让内容回归本身
          </span>
          <h1 className="hero-title fade-in-up">
            <span className="hero-mark" />
            <span className="gradient-text">{site.name}</span>
          </h1>
          <p className="hero-desc fade-in-up">{site.description}</p>
          <div className="hero-actions fade-in-up">
            <Link href="/search" className="btn btn-grad">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" />
              </svg>
              搜索文章
            </Link>
            <Link href="/archive" className="btn">
              浏览归档
            </Link>
          </div>

          {stats.posts > 0 ? (
            <div className="stats-bar fade-in-up">
              {statsItems.map((item) => (
                <div className="stat-card" key={item.label}>
                  <div className="stat-num gradient-text">{item.num}</div>
                  <div className="stat-label">{item.label}</div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </section>

      <section style={{ marginTop: '3.5rem' }}>
        <div className="section-heading">
          <h2>最近文章</h2>
          <Link href="/archive">全部文章 →</Link>
        </div>

        {featured ? (
          <Link href={`/post/${featured.slug}`} className="featured-post fade-in-up">
            <span className="featured-label">✦ 最新发布</span>
            <h3 className="featured-title">{featured.title}</h3>
            <p className="featured-summary">{featured.summary}</p>
            <div className="featured-meta">
              <time dateTime={featured.date}>{featured.date}</time>
              <span>约 {featured.readingMinutes} 分钟</span>
            </div>
          </Link>
        ) : null}

        {listPosts.length > 0 ? (
          <div className="post-list fade-in-up">
            {listPosts.map((post) => (
              <PostCard key={post.slug} post={post} />
            ))}
          </div>
        ) : !featured ? (
          <div className="empty-state">
            <h3>还没有文章</h3>
            <p>进入管理后台写下第一篇吧。</p>
            <Link href="/admin" className="btn btn-grad">去写作</Link>
          </div>
        ) : null}
        <Pager current={1} total={totalPages} />
      </section>
    </div>
  );
}
