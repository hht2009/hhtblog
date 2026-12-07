import type { Metadata } from 'next';
import type { ReactNode } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { getSite } from '@/lib/site';
import './globals.css';

export function generateMetadata(): Metadata {
  const site = getSite();
  return {
    title: { default: site.name, template: `%s · ${site.name}` },
    description: site.description,
    icons: { icon: '/favicon.svg' },
    openGraph: {
      title: site.name,
      description: site.description,
      type: 'website',
      locale: 'zh_CN',
    },
    twitter: { card: 'summary', title: site.name, description: site.description },
  };
}

/** 在首帧前应用主题，避免深色模式闪烁 */
const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem('hhtblog-theme');if(t!=='dark'&&t!=='light'){t=window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';}document.documentElement.setAttribute('data-theme',t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const site = getSite();
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body>
        <Header site={site} />
        <main id="main">{children}</main>
        <Footer site={site} />
      </body>
    </html>
  );
}
