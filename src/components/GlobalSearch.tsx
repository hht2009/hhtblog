'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

/** 全局搜索快捷键：Ctrl/Cmd + K 或 / 唤起搜索框 */
export default function GlobalSearch() {
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState('');
  const router = useRouter();

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable);

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setOpen((prev) => !prev);
      } else if (event.key === '/' && !typing && !open) {
        event.preventDefault();
        setOpen(true);
      } else if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const query = value.trim();
    setOpen(false);
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  }

  if (!open) {
    return (
      <button
        type="button"
        className="icon-btn quick-search-trigger"
        onClick={() => setOpen(true)}
        aria-label="快速搜索"
        title="快速搜索 (Ctrl/⌘ + K)"
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
          <circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" />
        </svg>
      </button>
    );
  }

  return (
    <div className="palette-overlay" onClick={() => setOpen(false)}>
      <div className="palette" onClick={(event) => event.stopPropagation()} role="dialog" aria-modal="true" aria-label="快速搜索">
        <form onSubmit={submit} className="palette-form">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
            <circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" />
          </svg>
          {/* eslint-disable-next-line jsx-a11y/no-autofocus */}
          <input
            autoFocus
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="搜索文章，回车跳转…"
            aria-label="搜索关键词"
          />
          <kbd className="search-kbd">ESC</kbd>
        </form>
        <div className="palette-hint">
          <span><kbd className="search-kbd">↵</kbd> 搜索</span>
          <span><kbd className="search-kbd">Esc</kbd> 关闭</span>
        </div>
      </div>
    </div>
  );
}
