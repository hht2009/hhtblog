import type { Metadata } from 'next';
import Link from 'next/link';
import { getSiteStats } from '@/lib/posts';
import { getSite } from '@/lib/site';

export const metadata: Metadata = { title: '关于' };
export const dynamic = 'force-dynamic';

export default function AboutPage() {
  const site = getSite();
  const stats = getSiteStats();
  const initial = site.author.trim().charAt(0) || 'H';

  return (
    <div className="container section">
      <h1 className="page-title">关于</h1>
      <p className="page-subtitle">关于这个站点和它的主人</p>

      <div className="about-card fade-in-up">
        {site.avatar ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={site.avatar} alt={site.author} className="avatar" />
        ) : (
          <div className="avatar" aria-hidden="true">{initial}</div>
        )}
        <div>
          <h2>{site.author}</h2>
          <p>{site.bio}</p>
        </div>
      </div>

      <div className="prose" style={{ marginTop: '2.5rem' }}>
        <h2>关于本站</h2>
        <p>
          本站由 <strong>{site.name}</strong> 驱动。所有文章都是本地 Markdown 文件，你可以通过管理后台直接写作、编辑和上传图片。
        </p>
        <p>
          界面追求克制与精致，把注意力还给文字。支持深色模式、全文搜索、分类标签、归档、代码高亮与图片灯箱。
        </p>

        <div className="stats-bar" style={{ marginTop: '1.5rem', maxWidth: 'none' }}>
          <div className="stat-card"><div className="stat-num gradient-text">{stats.posts}</div><div className="stat-label">篇文章</div></div>
          <div className="stat-card"><div className="stat-num gradient-text">{stats.tags}</div><div className="stat-label">个标签</div></div>
          <div className="stat-card"><div className="stat-num gradient-text">{stats.categories}</div><div className="stat-label">个分类</div></div>
          <div className="stat-card"><div className="stat-num gradient-text">{stats.days}</div><div className="stat-label">天沉淀</div></div>
        </div>

        <h2>联系方式</h2>
        <p>
          {site.social.length > 0 ? (
            site.social.map((item) => (
              <a key={item.href} href={item.href} target={item.href.startsWith('http') ? '_blank' : undefined} rel="noopener noreferrer" className="tag" style={{ marginRight: 10 }}>
                {item.label}
              </a>
            ))
          ) : (
            <span className="muted">暂未填写社交链接，可在后台「站点设置」中补充。</span>
          )}
        </p>
        <p>
          <Link href="/admin" className="btn btn-ghost">进入管理后台 →</Link>
        </p>
      </div>
    </div>
  );
}
