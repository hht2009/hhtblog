import type { Metadata } from 'next';
import Link from 'next/link';
import { getAllCategories } from '@/lib/posts';

export const metadata: Metadata = { title: '分类' };
export const dynamic = 'force-dynamic';

const ICONS = ['📚', '💡', '🛠️', '🌱', '🎨', '🚀', '📝', '🔭'];

export default function CategoriesPage() {
  const categories = getAllCategories();
  return (
    <div className="container section">
      <h1 className="page-title">分类</h1>
      <p className="page-subtitle">按分类整理所有文章，共 {categories.length} 个分类</p>
      {categories.length > 0 ? (
        <div className="card-grid fade-in-up">
          {categories.map((category, index) => (
            <Link
              key={category.name}
              href={`/categories/${encodeURIComponent(category.name)}`}
              className="card"
            >
              <h3>
                <span style={{ marginRight: 8 }}>{ICONS[index % ICONS.length]}</span>
                {category.name}
              </h3>
              <p><span className="card-count">{category.count}</span> 篇文章</p>
            </Link>
          ))}
        </div>
      ) : (
        <div className="empty-state">
          <h3>还没有分类</h3>
          <p>写作时添加分类，文章会自动归类到这里。</p>
        </div>
      )}
    </div>
  );
}
