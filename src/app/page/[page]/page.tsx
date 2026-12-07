import Link from 'next/link';
import { notFound } from 'next/navigation';
import Pager from '@/components/Pager';
import PostCard from '@/components/PostCard';
import { getPostMetaList } from '@/lib/posts';

const PAGE_SIZE = 6;

export const dynamic = 'force-dynamic';

export default async function PaginatedHomePage({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  const { page: raw } = await params;
  const page = Number(raw);
  if (!Number.isInteger(page) || page < 2) notFound();

  const posts = getPostMetaList();
  const totalPages = Math.max(1, Math.ceil(posts.length / PAGE_SIZE));
  if (page > totalPages) notFound();

  return (
    <div className="container section">
      <div className="section-heading">
        <h2>文章列表 · 第 {page} 页</h2>
        <Link href="/">返回首页 →</Link>
      </div>
      <div className="post-list">
        {posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE).map((post) => (
          <PostCard key={post.slug} post={post} />
        ))}
      </div>
      <Pager current={page} total={totalPages} />
    </div>
  );
}
