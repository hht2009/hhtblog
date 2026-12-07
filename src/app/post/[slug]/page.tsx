import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import MarkdownContent from '@/components/MarkdownContent';
import PostInteractions from '@/components/PostInteractions';
import ProgressBar from '@/components/ProgressBar';
import Toc from '@/components/Toc';
import { renderMarkdown } from '@/lib/markdown';
import { getPostBySlug, getPostMetaList, getRelatedPosts } from '@/lib/posts';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) return { title: '文章未找到' };
  return {
    title: post.title,
    description: post.summary,
    openGraph: {
      type: 'article',
      title: post.title,
      description: post.summary,
      publishedTime: post.date,
      images: post.cover ? [post.cover] : undefined,
    },
  };
}

export default async function PostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post) notFound();

  const { html, toc } = await renderMarkdown(post.content);
  const all = getPostMetaList();
  const index = all.findIndex((item) => item.slug === slug);
  const newer = index > 0 ? all[index - 1] : null;
  const older = index >= 0 && index < all.length - 1 ? all[index + 1] : null;
  const related = getRelatedPosts(slug, 3);

  return (
    <>
      <ProgressBar />
      <div className="container section">
        <header className="article-header fade-in-up">
          <div className="post-meta">
            <time dateTime={post.date}>{post.date}</time>
            {post.categories.map((category) => (
              <Link key={category} href={`/categories/${encodeURIComponent(category)}`} className="dot">
                {category}
              </Link>
            ))}
            <span className="dot">约 {post.readingMinutes} 分钟</span>
          </div>
          <h1 className="article-title">{post.title}</h1>
          {post.summary ? <p className="article-lead">{post.summary}</p> : null}
        </header>

        <div className="article-layout">
          <div className="article-main">
            {post.cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={post.cover} alt={post.title} className="article-cover" />
            ) : null}

            <MarkdownContent html={html} />

            {post.tags.length > 0 ? (
              <div className="post-tags" style={{ marginTop: '2.5rem' }}>
                {post.tags.map((tag) => (
                  <Link key={tag} href={`/tags/${encodeURIComponent(tag)}`} className="tag">
                    #{tag}
                  </Link>
                ))}
              </div>
            ) : null}

            <PostInteractions slug={post.slug} title={post.title} />

            <nav className="post-nav" aria-label="相邻文章">
              {newer ? (
                <Link href={`/post/${newer.slug}`}>
                  <small>← 更新的一篇</small>
                  <strong>{newer.title}</strong>
                </Link>
              ) : (
                <span />
              )}
              {older ? (
                <Link href={`/post/${older.slug}`} className="next">
                  <small>更早的一篇 →</small>
                  <strong>{older.title}</strong>
                </Link>
              ) : (
                <span />
              )}
            </nav>

            {related.length > 0 ? (
              <section className="related-section">
                <div className="section-heading"><h2>相关文章</h2></div>
                <div className="related-grid">
                  {related.map((item) => (
                    <Link key={item.slug} href={`/post/${item.slug}`} className="related-card">
                      <h4>{item.title}</h4>
                      <p>{item.date} · 约 {item.readingMinutes} 分钟</p>
                    </Link>
                  ))}
                </div>
              </section>
            ) : null}
          </div>
          <Toc items={toc} />
        </div>
      </div>
    </>
  );
}
