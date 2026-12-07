import type { Metadata } from 'next';
import Link from 'next/link';
import { getArchives } from '@/lib/posts';

export const metadata: Metadata = { title: '归档' };

export const dynamic = 'force-dynamic';

export default function ArchivePage() {
  const groups = getArchives();
  return (
    <div className="container section">
      <h1 className="page-title">归档</h1>
      <p className="page-subtitle">所有文章，按时间排列</p>
      {groups.length > 0 ? (
        groups.map((group) => (
          <section key={group.year} className="archive-year fade-in-up">
            <h2><span className="year-num">{group.year}</span><span className="muted" style={{ fontSize: '0.7em', fontWeight: 500 }}>· {group.posts.length} 篇</span></h2>
            {group.posts.map((post) => (
              <div key={post.slug} className="archive-row">
                <time dateTime={post.date}>{post.date.slice(5)}</time>
                <Link href={`/post/${post.slug}`}>{post.title}</Link>
              </div>
            ))}
          </section>
        ))
      ) : (
        <div className="empty-state">
          <h3>还没有文章</h3>
          <p>写下第一篇，归档就会自动生成。</p>
        </div>
      )}
    </div>
  );
}
