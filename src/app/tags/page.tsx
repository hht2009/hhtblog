import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllTags } from '@/lib/posts';

export const metadata: Metadata = { title: '标签' };
export const dynamic = 'force-dynamic';

export default function TagsPage() {
  const tags = getAllTags();
  const max = Math.max(1, ...tags.map((t) => t.count));

  return (
    <div className="container section">
      <h1 className="page-title">标签</h1>
      <p className="page-subtitle">按主题浏览所有文章，共 {tags.length} 个标签</p>
      {tags.length > 0 ? (
        <div className="tag-cloud fade-in-up">
          {tags.map((tag) => {
            const ratio = tag.count / max;
            const size = 0.85 + ratio * 0.75;
            return (
              <Link
                key={tag.name}
                href={`/tags/${encodeURIComponent(tag.name)}`}
                className="tag"
                style={{ '--tag-size': `${size.toFixed(2)}rem` } as React.CSSProperties}
              >
                #{tag.name}
                <span className="tag-num">{tag.count}</span>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h3>还没有标签</h3>
          <p>写作时添加标签，文章会自动归类到这里。</p>
        </div>
      )}
    </div>
  );
}
