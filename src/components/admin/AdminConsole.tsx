'use client';

import { useState } from 'react';
import type { Post, SiteConfig } from '@/lib/types';
import { api } from '@/lib/client-api';
import MarkdownEditor from './MarkdownEditor';
import PostManager from './PostManager';
import SiteSettings from './SiteSettings';

type Tab = 'posts' | 'write' | 'site';

function emptyPost(): Post {
  return {
    slug: '',
    title: '',
    date: new Date().toISOString().slice(0, 10),
    tags: [],
    categories: [],
    summary: '',
    cover: '',
    draft: false,
    readingMinutes: 1,
    content: '',
  };
}

export default function AdminConsole() {
  const [tab, setTab] = useState<Tab>('posts');
  const [editing, setEditing] = useState<Post | null>(null);
  const [editorKey, setEditorKey] = useState(0);
  const [message, setMessage] = useState('');

  function startEdit(post: Post) {
    setEditing(post);
    setEditorKey((key) => key + 1);
    setTab('write');
    setMessage('');
  }

  function startCreate() {
    setEditing(emptyPost());
    setEditorKey((key) => key + 1);
    setTab('write');
    setMessage('');
  }

  async function savePost(post: Post): Promise<string> {
    const isNew = !editing || !editing.slug;
    const result = isNew ? await api.createPost(post) : await api.updatePost(editing!.slug, post);
    // 保存后切换为编辑已有文章，避免重复新建
    setEditing(post);
    return result.notice || '文章已保存';
  }

  async function saveSite(site: SiteConfig): Promise<string> {
    const result = await api.saveSite(site);
    return result.notice || '站点设置已保存';
  }

  return (
    <>
      <div className="admin-head">
        <div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>
            管理后台
          </h1>
          <p className="page-subtitle" style={{ marginBottom: 0 }}>
            写作、整理与发布，一切都在本地完成
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={startCreate}>
            + 写文章
          </button>
          <button
            type="button"
            className="btn"
            onClick={async () => {
              await api.logout();
              window.location.reload();
            }}
          >
            退出登录
          </button>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        <button type="button" className={tab === 'posts' ? 'active' : ''} onClick={() => setTab('posts')}>
          文章管理
        </button>
        <button type="button" className={tab === 'write' ? 'active' : ''} onClick={() => setTab('write')}>
          {editing?.slug ? '编辑文章' : '写文章'}
        </button>
        <button type="button" className={tab === 'site' ? 'active' : ''} onClick={() => setTab('site')}>
          站点设置
        </button>
      </div>

      {message ? <div className="notice notice-success">{message}</div> : null}

      {tab === 'posts' ? <PostManager onEdit={startEdit} onCreate={startCreate} /> : null}
      {tab === 'write' ? (
        <MarkdownEditor
          key={editorKey}
          initialPost={editing || emptyPost()}
          onSave={savePost}
          onDone={(notice) => {
            setMessage(notice);
            setTimeout(() => setMessage(''), 5000);
          }}
        />
      ) : null}
      {tab === 'site' ? (
        <SiteSettings
          onSave={saveSite}
          onDone={(notice) => {
            setMessage(notice);
            setTimeout(() => setMessage(''), 5000);
          }}
        />
      ) : null}
    </>
  );
}
