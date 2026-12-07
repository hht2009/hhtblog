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
  params: Promise<{ tag: string }>;
}): Promise<Metadata> {
  const { tag } = await params;
  return { title: `标签：${decodeParam(tag)}` };
}

export const dynamic = 'force-dynamic';

export default async function TagPostsPage({ params }: { params: Promise<{ tag: string }> }) {
  const { tag: rawTag } = await params;
  const tag = decodeParam(rawTag);
  const posts = getPostMetaList().filter((post) => post.tags.includes(tag));
  if (posts.length === 0) notFound();

  return (
    <div className="container section">
      <div className="section-heading">
        <div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>
            #{tag}
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            共 {posts.length} 篇文章
          </p>
        </div>
        <Link href="/tags">全部标签 →</Link>
      </div>
      <div className="post-list">
        {posts.map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
    </div>
  );
}
