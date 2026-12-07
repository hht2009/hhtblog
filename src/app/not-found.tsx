import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="container section">
      <div className="empty-state">
        <h1 style={{ fontSize: '4rem', margin: 0, color: 'var(--accent)' }}>404</h1>
        <h3>这里什么都没有</h3>
        <p>页面可能已经移动，或者从未存在过。</p>
        <Link href="/" className="btn btn-primary">
          返回首页
        </Link>
      </div>
    </div>
  );
}
