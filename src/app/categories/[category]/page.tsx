import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import PostCard from '@/components/PostCard';
import { getPostMetaList } from '@/lib/posts';

function decodeParam(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;
  return { title: `分类：${decodeParam(category)}` };
}

export const dynamic = 'force-dynamic';

export default async function CategoryPostsPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: rawCategory } = await params;
  const category = decodeParam(rawCategory);
  const posts = getPostMetaList().filter((post) => post.categories.includes(category));
  if (posts.length === 0) notFound();

  return (
    <div className="container section">
      <div className="section-heading">
        <div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>
            {category}
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            共 {posts.length} 篇文章
          </p>
        </div>
        <Link href="/categories">全部分类 →</Link>
      </div>
      <div className="post-list">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
