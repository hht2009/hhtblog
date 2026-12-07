import Link from 'next/link';

export default function Pager({
  current,
  total,
  basePath = '/',
}: {
  current: number;
  total: number;
  basePath?: string;
}) {
  if (total <= 1) return null;
  const href = (page: number) =>
    page === 1 ? basePath : `${basePath.replace(/\/$/, '')}/page/${page}`;

  return (
    <nav className="pager" aria-label="文章分页">
      {current > 1 ? (
        <Link href={href(current - 1)}>← 上一页</Link>
      ) : (
        <span className="disabled">← 上一页</span>
      )}
      <span>
        {current} / {total}
      </span>
      {current < total ? (
        <Link href={href(current + 1)}>下一页 →</Link>
      ) : (
        <span className="disabled">下一页 →</span>
      )}
    </nav>
  );
}
