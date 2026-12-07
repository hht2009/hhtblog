import Link from 'next/link';
import { resolveIcpLink, resolvePoliceLink } from '@/lib/site';
import type { SiteConfig } from '@/lib/types';

/** 公安备案小图标：按规范展示公安备案标识 */
function PoliceBadge() {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src="/police-badge.png"
      alt="公安备案"
      width="14"
      height="15"
      aria-hidden="true"
      style={{ marginRight: 5 }}
    />
  );
}

export default function Footer({ site }: { site: SiteConfig }) {
  const hasBeian = Boolean(site.icp.trim() || site.policeRecord.trim());

  return (
    <footer className="site-footer">
      <div className="container-wide footer-inner">
        <div>
          <div>{site.footer}</div>
          {hasBeian ? (
            <div className="beian-row">
              {site.icp.trim() ? (
                <a href={resolveIcpLink(site)} target="_blank" rel="noopener noreferrer" title="工信部 ICP 备案查询">
                  {site.icp}
                </a>
              ) : null}
              {site.policeRecord.trim() ? (
                <a
                  href={resolvePoliceLink(site)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="全国互联网安全管理服务平台 · 公安备案查询"
                >
                  <PoliceBadge />
                  <span>公安备案 {site.policeRecord}</span>
                </a>
              ) : null}
            </div>
          ) : null}
        </div>
        <div className="footer-links">
          {site.social.map((item) => {
            const external = item.href.startsWith('http');
            return external ? (
              <a key={item.href} href={item.href} target="_blank" rel="noopener noreferrer">
                {item.label}
              </a>
            ) : (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            );
          })}
          <Link href="/admin">管理</Link>
        </div>
      </div>
    </footer>
  );
}
