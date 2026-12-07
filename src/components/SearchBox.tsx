'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

export default function SearchBox({
  initialQuery = '',
  value,
  onValueChange,
}: {
  initialQuery?: string;
  value?: string;
  onValueChange?: (value: string) => void;
}) {
  const [inner, setInner] = useState(initialQuery);
  const router = useRouter();
  const current = value !== undefined ? value : inner;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = current.trim();
    onValueChange?.(query);
    router.push(query ? `/search?q=${encodeURIComponent(query)}` : '/search');
  }

  return (
    <form className="search-box" onSubmit={submit} role="search">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.6-3.6" />
      </svg>
      <input
        type="search"
        value={current}
        onChange={(event) => {
          setInner(event.target.value);
          onValueChange?.(event.target.value);
        }}
        placeholder="搜索文章标题、正文或标签…"
        aria-label="搜索文章"
      />
      <kbd className="search-kbd" aria-hidden="true">⌘K</kbd>
      <button type="submit" className="btn btn-sm btn-ghost" aria-label="提交搜索">
        搜索
      </button>
    </form>
  );
}
