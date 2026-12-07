import type { Metadata } from 'next';
import SearchClient from '@/components/SearchClient';
import { getAllPosts } from '@/lib/posts';

export const metadata: Metadata = { title: '搜索' };

export const dynamic = 'force-dynamic';

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q } = await searchParams;
  const posts = getAllPosts();

  return (
    <div className="container section">
      <h1 className="page-title">搜索</h1>
      <p className="page-subtitle">在标题、正文与标签中查找内容</p>
      <SearchClient initialQuery={q || ''} posts={posts} />
    </div>
  );
}
