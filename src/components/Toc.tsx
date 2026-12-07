'use client';

import { useEffect, useState } from 'react';
import type { TocItem } from '@/lib/types';

export default function Toc({ items }: { items: TocItem[] }) {
  const [active, setActive] = useState('');

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-90px 0px -70% 0px' },
    );
    for (const item of items) {
      const element = document.getElementById(item.id);
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <aside className="toc" aria-label="文章目录">
      <div className="toc-title">目录</div>
      <ul className="toc-list">
        {items.map((item) => (
          <li key={item.id} className={item.level === 3 ? 'level-3' : undefined}>
            <a href={`#${item.id}`} className={active === item.id ? 'active' : undefined}>
              {item.text}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}
