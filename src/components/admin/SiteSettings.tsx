'use client';

import { useEffect, useState, type FormEvent } from 'react';
import { api } from '@/lib/client-api';
import type { SiteConfig } from '@/lib/types';

type LinkItem = { label: string; href: string };

export default function SiteSettings({
  onSave,
  onDone,
}: {
  onSave: (site: SiteConfig) => Promise<string>;
  onDone: (notice: string) => void;
}) {
  const [site, setSite] = useState<SiteConfig | null>(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api
      .getSite()
      .then(setSite)
      .catch((caught) => setError(caught instanceof Error ? caught.message : '加载配置失败'));
  }, []);

  if (!site) {
    return <p className="muted">{error || '正在加载站点配置…'}</p>;
  }

  function set<K extends keyof SiteConfig>(field: K, value: SiteConfig[K]) {
    setSite((current) => (current ? { ...current, [field]: value } : current));
  }

  function setLinks(field: 'nav' | 'social', index: number, patch: Partial<LinkItem>) {
    const list = [...site![field]];
    list[index] = { ...list[index], ...patch };
    set(field, list as SiteConfig[typeof field]);
  }

  function addLink(field: 'nav' | 'social') {
    set(field, [...site![field], { label: '', href: '' }] as SiteConfig[typeof field]);
  }

  function removeLink(field: 'nav' | 'social', index: number) {
    set(field, site![field].filter((_, i) => i !== index) as SiteConfig[typeof field]);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const notice = await onSave(site!);
      onDone(notice);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '保存失败');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit}>
      {error ? <div className="notice notice-error">{error}</div> : null}

      <h2 style={{ fontSize: '1.15rem', marginTop: 0 }}>基本信息</h2>
      <div className="form-row">
        <div className="field">
          <label htmlFor="site-name">站点名称</label>
          <input id="site-name" className="input" value={site.name} onChange={(e) => set('name', e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="site-author">作者</label>
          <input id="site-author" className="input" value={site.author} onChange={(e) => set('author', e.target.value)} />
        </div>
      </div>
      <div className="field">
        <label htmlFor="site-desc">站点描述（用于 SEO 与首页展示）</label>
        <input id="site-desc" className="input" value={site.description} onChange={(e) => set('description', e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="site-bio">个人简介（关于页）</label>
        <textarea id="site-bio" className="textarea" value={site.bio} onChange={(e) => set('bio', e.target.value)} />
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="site-avatar">头像地址（可选）</label>
          <input id="site-avatar" className="input" value={site.avatar} onChange={(e) => set('avatar', e.target.value)} placeholder="/uploads/avatar.png" />
        </div>
        <div className="field">
          <label htmlFor="site-footer">页脚文字</label>
          <input id="site-footer" className="input" value={site.footer} onChange={(e) => set('footer', e.target.value)} />
        </div>
      </div>

      <h2 style={{ fontSize: '1.15rem', marginTop: '2rem' }}>备案信息</h2>
      <p className="field-hint" style={{ marginTop: 0 }}>
        填写后页脚将显示可点击的备案号。公安备案号前会自动添加小图标，链接留空时按备案号自动推导。
      </p>
      <div className="form-row">
        <div className="field">
          <label htmlFor="icp">ICP 备案号</label>
          <input id="icp" className="input" value={site.icp} onChange={(e) => set('icp', e.target.value)} placeholder="粤ICP备12345678号" />
        </div>
        <div className="field">
          <label htmlFor="icp-link">ICP 查询链接</label>
          <input id="icp-link" className="input" value={site.icpLink} onChange={(e) => set('icpLink', e.target.value)} placeholder="留空默认工信部备案系统" />
          <span className="field-hint">默认：https://beian.miit.gov.cn/</span>
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="police">公安备案号</label>
          <input id="police" className="input" value={site.policeRecord} onChange={(e) => set('policeRecord', e.target.value)} placeholder="粤公网安备 44030002000001号" />
        </div>
        <div className="field">
          <label htmlFor="police-link">公安备案查询链接</label>
          <input id="police-link" className="input" value={site.policeLink} onChange={(e) => set('policeLink', e.target.value)} placeholder="留空自动推导" />
          <span className="field-hint">默认：全国互联网安全管理服务平台</span>
        </div>
      </div>

      <h2 style={{ fontSize: '1.15rem', marginTop: '2rem' }}>导航菜单</h2>
      {site.nav.map((item, index) => (
        <div key={index} className="form-row">
          <div className="field">
            <input className="input" value={item.label} onChange={(e) => setLinks('nav', index, { label: e.target.value })} placeholder="名称" aria-label={`导航名称 ${index + 1}`} />
          </div>
          <div className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input className="input" value={item.href} onChange={(e) => setLinks('nav', index, { href: e.target.value })} placeholder="/path" aria-label={`导航链接 ${index + 1}`} />
            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLink('nav', index)}>
              删除
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-sm" onClick={() => addLink('nav')}>
        + 添加导航
      </button>

      <h2 style={{ fontSize: '1.15rem', marginTop: '2rem' }}>社交链接</h2>
      {site.social.map((item, index) => (
        <div key={index} className="form-row">
          <div className="field">
            <input className="input" value={item.label} onChange={(e) => setLinks('social', index, { label: e.target.value })} placeholder="GitHub" aria-label={`社交名称 ${index + 1}`} />
          </div>
          <div className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <input className="input" value={item.href} onChange={(e) => setLinks('social', index, { href: e.target.value })} placeholder="https://..." aria-label={`社交链接 ${index + 1}`} />
            <button type="button" className="btn btn-sm btn-danger" onClick={() => removeLink('social', index)}>
              删除
            </button>
          </div>
        </div>
      ))}
      <button type="button" className="btn btn-sm" onClick={() => addLink('social')}>
        + 添加链接
      </button>

      <div style={{ marginTop: '2.5rem', display: 'flex', gap: 8 }}>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? '保存中…' : '保存站点设置'}
        </button>
      </div>
    </form>
  );
}
