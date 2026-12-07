'use client';

import { useEffect, useRef, useState } from 'react';

const COPY_ICON =
  '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';

/**
 * Markdown 正文渲染 + 客户端交互增强。
 * HTML 由 unified 管道生成且未开启 raw HTML 直通，dangerouslySetInnerHTML 安全。
 * 挂载后为代码块注入复制按钮、为图片绑定灯箱预览。
 */
export default function MarkdownContent({ html }: { html: string }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const [lightbox, setLightbox] = useState<string | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    root.querySelectorAll('pre').forEach((pre) => {
      if (pre.querySelector('.copy-code-btn')) return;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'copy-code-btn';
      btn.setAttribute('aria-label', '复制代码');
      btn.innerHTML = `${COPY_ICON}<span>复制</span>`;
      btn.addEventListener('click', async (event) => {
        event.preventDefault();
        const code = pre.querySelector('code');
        const text = code?.textContent ?? pre.textContent ?? '';
        try {
          await navigator.clipboard.writeText(text);
          btn.classList.add('copied');
          btn.innerHTML = '<span>✓ 已复制</span>';
          window.setTimeout(() => {
            btn.classList.remove('copied');
            btn.innerHTML = `${COPY_ICON}<span>复制</span>`;
          }, 1800);
        } catch {
          btn.innerHTML = '<span>复制失败</span>';
        }
      });
      pre.appendChild(btn);
    });

    root.querySelectorAll('img').forEach((img) => {
      if (img.dataset.lightboxBound === '1') return;
      img.dataset.lightboxBound = '1';
      img.addEventListener('click', () => setLightbox((img as HTMLImageElement).src));
    });
  }, [html]);

  return (
    <>
      <div ref={rootRef} className="prose" dangerouslySetInnerHTML={{ __html: html }} />
      {lightbox ? (
        <div
          className="lightbox"
          role="dialog"
          aria-label="图片预览"
          onClick={() => setLightbox(null)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={lightbox} alt="预览" onClick={(event) => event.stopPropagation()} />
        </div>
      ) : null}
    </>
  );
}
