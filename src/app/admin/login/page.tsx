'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';
import { api } from '@/lib/client-api';

export default function LoginPage() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setLoading(true);
    try {
      await api.login(password);
      router.push('/admin');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '登录失败');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="login-card">
      <h1>管理后台</h1>
      <p>请输入管理密码以继续</p>
      <form onSubmit={submit}>
        {error ? <div className="notice notice-error">{error}</div> : null}
        <div className="field">
          <label htmlFor="password">管理密码</label>
          <input
            id="password"
            type="password"
            className="input"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="请输入密码"
            autoFocus
            required
          />
          <span className="field-hint">默认密码 hhtblog2026，请在部署时通过环境变量修改。</span>
        </div>
        <button type="submit" className="btn btn-primary" disabled={loading || !password}>
          {loading ? '登录中…' : '登录'}
        </button>
      </form>
    </div>
  );
}
