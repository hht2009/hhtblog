'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { SiteConfig } from '@/lib/types';
import GlobalSearch from './GlobalSearch';
import ThemeToggle from './ThemeToggle';

/** hhtblog 原创标识：字母 h 与一点微光（渐变版） */
function BrandMark() {
  return (
    <svg className="brand-mark" viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="brandGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6366f1" />
          <stop offset="0.5" stopColor="#4f46e5" />
          <stop offset="1" stopColor="#7c3aed" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#brandGrad)" />
      <path
        d="M19 14v36M19 32h18a9 9 0 0 1 9 9v9"
        fill="none"
        stroke="#ffffff"
        strokeWidth="7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="46" cy="18" r="5" fill="#c7d2fe" />
    </svg>
  );
}

export default function Header({ site }: { site: SiteConfig }) {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <div className="container-wide header-inner">
        <Link href="/" className="brand" aria-label={`${site.name} 首页`}>
          <BrandMark />
          <span className="brand-name">{site.name}</span>
        </Link>

        <nav className="nav" aria-label="主导航">
          {site.nav.map((item) => {
            const active =
              item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link key={item.href} href={item.href} className={active ? 'active' : undefined} aria-current={active ? 'page' : undefined}>
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="header-actions">
          <GlobalSearch />
          <ThemeToggle />
          <Link href="/admin" className="icon-btn" aria-label="管理后台" title="管理后台">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="8" r="3.5" />
              <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
