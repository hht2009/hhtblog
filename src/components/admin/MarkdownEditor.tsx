'use client';

import {
  useEffect,
  useRef,
  useState,
  type ClipboardEvent,
  type DragEvent,
} from 'react';
import { api, apiRequest } from '@/lib/client-api';
import type { Post } from '@/lib/types';
import EditorToolbar, { type EditorMode, type ToolAction } from './EditorToolbar';

/**
 * 功能完整的 Markdown 编辑器：
 * 工具栏 / 分屏预览 / 快捷键 / 撤销重做 / 拖拽与粘贴上传 / 草稿自动保存 / 元数据表单
 */
export default function MarkdownEditor({
  initialPost,
  onSave,
  onDone,
}: {
  initialPost: Post;
  onSave: (post: Post) => Promise<string>;
  onDone: (notice: string) => void;
}) {
  const [post, setPost] = useState<Post>(initialPost);
  const [mode, setMode] = useState<EditorMode>('split');
  const [html, setHtml] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dragging, setDragging] = useState(false);
  const [draftRestored, setDraftRestored] = useState(false);
  const [wordCount, setWordCount] = useState(0);

  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const historyRef = useRef<string[]>([initialPost.content]);
  const historyIndexRef = useRef(0);
  const syncingRef = useRef(false);

  const draftKey = `hhtblog-draft-${initialPost.slug || 'new'}`;

  function updateField<K extends keyof Post>(field: K, value: Post[K]) {
    setPost((current) => ({ ...current, [field]: value }));
  }

  function setContent(next: string, record = true) {
    setPost((current) => ({ ...current, content: next }));
    if (record) {
      const stack = historyRef.current.slice(0, historyIndexRef.current + 1);
      stack.push(next);
      historyRef.current = stack;
      historyIndexRef.current = stack.length - 1;
    }
  }

  function getSelection() {
    const element = textareaRef.current;
    return {
      start: element?.selectionStart ?? post.content.length,
      end: element?.selectionEnd ?? post.content.length,
    };
  }

  function focusAt(start: number, end: number) {
    requestAnimationFrame(() => {
      const element = textareaRef.current;
      if (!element) return;
      element.focus();
      element.setSelectionRange(start, end);
    });
  }

  function applyWrap(before: string, after: string, placeholder: string) {
    const { start, end } = getSelection();
    const selected = post.content.slice(start, end) || placeholder;
    setContent(post.content.slice(0, start) + before + selected + after + post.content.slice(end));
    focusAt(start + before.length, start + before.length + selected.length);
  }

  function applyLinePrefix(prefix: string, placeholder: string, numbered = false) {
    const { start, end } = getSelection();
    const lineStart = post.content.lastIndexOf('\n', Math.max(0, start - 1)) + 1;
    let lineEnd = post.content.indexOf('\n', end);
    if (lineEnd === -1) lineEnd = post.content.length;
    const block = post.content.slice(lineStart, lineEnd);
    const transformed = block
      .split('\n')
      .map((line, index) => {
        const text = line || placeholder;
        return numbered ? `${index + 1}. ${text}` : `${prefix}${text}`;
      })
      .join('\n');
    setContent(post.content.slice(0, lineStart) + transformed + post.content.slice(lineEnd));
    focusAt(lineStart, lineStart + transformed.length);
  }

  function insertBlock(text: string) {
    const { start, end } = getSelection();
    const left = post.content.slice(0, start);
    const prefix = left && !left.endsWith('\n') ? '\n' : '';
    setContent(left + prefix + text + post.content.slice(end));
    const position = left.length + prefix.length + text.length;
    focusAt(position, position);
  }

  function undo() {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const content = historyRef.current[historyIndexRef.current];
    setPost((current) => ({ ...current, content }));
  }

  function redo() {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const content = historyRef.current[historyIndexRef.current];
    setPost((current) => ({ ...current, content }));
  }

  function handleAction(action: ToolAction) {
    switch (action) {
      case 'h1': applyLinePrefix('# ', '标题'); break;
      case 'h2': applyLinePrefix('## ', '标题'); break;
      case 'h3': applyLinePrefix('### ', '标题'); break;
      case 'bold': applyWrap('**', '**', '加粗文字'); break;
      case 'italic': applyWrap('*', '*', '斜体文字'); break;
      case 'strike': applyWrap('~~', '~~', '删除线'); break;
      case 'inline-code': applyWrap('`', '`', '代码'); break;
      case 'quote': applyLinePrefix('> ', '引用文字'); break;
      case 'ul': applyLinePrefix('- ', '列表项'); break;
      case 'ol': applyLinePrefix('', '列表项', true); break;
      case 'task': applyLinePrefix('- [ ] ', '任务项'); break;
      case 'link': applyWrap('[', '](https://example.com)', '链接文字'); break;
      case 'table': insertBlock('| 列一 | 列二 |\n| :--- | :--- |\n| 内容 | 内容 |'); break;
      case 'codeblock': insertBlock('```js\n// 在这里写代码\n```'); break;
      case 'hr': insertBlock('\n---\n'); break;
      case 'undo': undo(); break;
      case 'redo': redo(); break;
    }
    if (mode === 'preview') setMode('split');
  }

  async function upload(file: File) {
    setUploading(true);
    setError('');
    try {
      const result = await api.uploadImage(file);
      const alt = file.name.replace(/\.[^.]+$/, '');
      insertBlock(`![${alt}](${result.data.url})`);
      setNotice(result.notice || '图片已上传');
      setTimeout(() => setNotice(''), 5000);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '上传失败');
    } finally {
      setUploading(false);
    }
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) void upload(file);
  }

  function onPaste(event: ClipboardEvent<HTMLTextAreaElement>) {
    const file = Array.from(event.clipboardData.items)
      .find((item) => item.type.startsWith('image/'))
      ?.getAsFile();
    if (file) {
      event.preventDefault();
      void upload(file);
    }
  }

  function onEditScroll() {
    if (mode !== 'split' || syncingRef.current) return;
    const textarea = textareaRef.current;
    const preview = previewRef.current;
    if (!textarea || !preview) return;
    const textMax = textarea.scrollHeight - textarea.clientHeight;
    const previewMax = preview.scrollHeight - preview.clientHeight;
    if (textMax <= 0 || previewMax <= 0) return;
    syncingRef.current = true;
    preview.scrollTop = (textarea.scrollTop / textMax) * previewMax;
    requestAnimationFrame(() => { syncingRef.current = false; });
  }

  function onPreviewScroll() {
    if (mode !== 'split' || syncingRef.current) return;
    const textarea = textareaRef.current;
    const preview = previewRef.current;
    if (!textarea || !preview) return;
    const textMax = textarea.scrollHeight - textarea.clientHeight;
    const previewMax = preview.scrollHeight - preview.clientHeight;
    if (textMax <= 0 || previewMax <= 0) return;
    syncingRef.current = true;
    textarea.scrollTop = (preview.scrollTop / previewMax) * textMax;
    requestAnimationFrame(() => { syncingRef.current = false; });
  }

  async function save() {
    if (!post.title.trim()) {
      setError('请填写文章标题');
      return;
    }
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/.test(post.slug)) {
      setError('文章标识仅允许字母、数字、横线、下划线，且以字母或数字开头');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const result = await onSave(post);
      try { localStorage.removeItem(draftKey); } catch { /* 忽略存储不可用 */ }
      setDraftRestored(false);
      onDone(result);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : '保存失败');
    } finally {
      setSaving(false);
    }
  }

  // 恢复未保存草稿
  useEffect(() => {
    try {
      const raw = localStorage.getItem(draftKey);
      if (!raw) return;
      const draft = JSON.parse(raw) as Post;
      if (draft && typeof draft.content === 'string' && draft.content !== initialPost.content) {
        setPost(draft);
        setDraftRestored(true);
        historyRef.current = [draft.content];
        historyIndexRef.current = 0;
      }
    } catch {
      // 损坏的草稿直接忽略
    }
    // 仅在编辑器实例初始化时检查一次
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [draftKey]);

  // 自动保存草稿
  useEffect(() => {
    const timer = setTimeout(() => {
      try { localStorage.setItem(draftKey, JSON.stringify(post)); } catch { /* 忽略 */ }
    }, 1000);
    return () => clearTimeout(timer);
  }, [post, draftKey]);

  // 预览渲染（与前台使用同一渲染管道）
  useEffect(() => {
    if (mode === 'edit') return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      try {
        const data = await apiRequest<{ html: string }>('/api/render', {
          method: 'POST',
          body: JSON.stringify({ content: post.content }),
        });
        if (!cancelled) setHtml(data.html);
      } catch {
        if (!cancelled) setHtml('<p class="editor-preview-empty">预览渲染失败，请重试</p>');
      }
    }, 300);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [post.content, mode]);

  // 字数统计
  useEffect(() => {
    const plain = post.content.replace(/[#>*_`~|[\]()-]/g, '');
    const chinese = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
    const english = (plain.match(/[a-zA-Z0-9]+/g) || []).length;
    setWordCount(chinese + english);
  }, [post.content]);

  // 快捷键（不设依赖数组，确保闭包始终为最新状态）
  useEffect(() => {
    function handler(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey)) return;
      const key = event.key.toLowerCase();
      if (key === 's') {
        event.preventDefault();
        void save();
      } else if (key === 'b') {
        event.preventDefault();
        handleAction('bold');
      } else if (key === 'i') {
        event.preventDefault();
        handleAction('italic');
      } else if (key === 'k') {
        event.preventDefault();
        handleAction('link');
      } else if (key === 'z' && !event.shiftKey) {
        event.preventDefault();
        undo();
      } else if (key === 'y' || (key === 'z' && event.shiftKey)) {
        event.preventDefault();
        redo();
      }
    }
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  return (
    <div>
      {error ? <div className="notice notice-error">{error}</div> : null}
      {notice ? <div className="notice notice-success">{notice}</div> : null}
      {draftRestored ? (
        <div className="notice notice-success">
          已恢复上次未保存的草稿。
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            style={{ marginLeft: 8 }}
            onClick={() => {
              try { localStorage.removeItem(draftKey); } catch { /* 忽略 */ }
              setPost(initialPost);
              setDraftRestored(false);
              historyRef.current = [initialPost.content];
              historyIndexRef.current = 0;
            }}
          >
            丢弃草稿
          </button>
        </div>
      ) : null}

      <div className="form-row">
        <div className="field">
          <label htmlFor="post-title">文章标题</label>
          <input
            id="post-title"
            className="input"
            value={post.title}
            onChange={(event) => updateField('title', event.target.value)}
            placeholder="给文章起个名字"
          />
        </div>
        <div className="field">
          <label htmlFor="post-slug">文章标识（slug）</label>
          <input
            id="post-slug"
            className="input"
            value={post.slug}
            onChange={(event) => updateField('slug', event.target.value)}
            placeholder="my-first-post"
          />
          <span className="field-hint">决定文章网址，仅字母、数字、横线、下划线</span>
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="post-date">发布日期</label>
          <input
            id="post-date"
            type="date"
            className="input"
            value={post.date}
            onChange={(event) => updateField('date', event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="post-cover">封面图地址（可选）</label>
          <input
            id="post-cover"
            className="input"
            value={post.cover}
            onChange={(event) => updateField('cover', event.target.value)}
            placeholder="/uploads/cover.png"
          />
        </div>
      </div>
      <div className="form-row">
        <div className="field">
          <label htmlFor="post-tags">标签（逗号分隔）</label>
          <input
            id="post-tags"
            className="input"
            value={post.tags.join(', ')}
            onChange={(event) =>
              updateField('tags', event.target.value.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean))
            }
            placeholder="技术, 随笔"
          />
        </div>
        <div className="field">
          <label htmlFor="post-categories">分类（逗号分隔）</label>
          <input
            id="post-categories"
            className="input"
            value={post.categories.join(', ')}
            onChange={(event) =>
              updateField('categories', event.target.value.split(/[,，]/).map((item) => item.trim()).filter(Boolean))
            }
            placeholder="技术"
          />
        </div>
      </div>
      <div className="field">
        <label htmlFor="post-summary">摘要（留空则自动从正文提取）</label>
        <input
          id="post-summary"
          className="input"
          value={post.summary}
          onChange={(event) => updateField('summary', event.target.value)}
        />
      </div>
      <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: '0.85rem', color: 'var(--text-muted)' }}>
        <input
          type="checkbox"
          checked={post.draft}
          onChange={(event) => updateField('draft', event.target.checked)}
          style={{ accentColor: 'var(--accent)' }}
        />
        存为草稿（草稿不在前台显示）
      </label>

      <div
        className={`editor-wrap ${dragging ? 'editor-dropzone-active' : ''}`}
        onDragOver={(event) => { event.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <EditorToolbar
          mode={mode}
          onModeChange={setMode}
          onAction={handleAction}
          onUpload={() => fileInputRef.current?.click()}
          uploading={uploading}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/gif,image/webp"
          hidden
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.target.value = '';
          }}
        />

        <div className={`editor-main mode-${mode}`}>
          {mode !== 'preview' ? (
            <textarea
              ref={textareaRef}
              className="editor-textarea"
              value={post.content}
              onChange={(event) => setContent(event.target.value)}
              onScroll={onEditScroll}
              onPaste={onPaste}
              placeholder="从这里开始写作……支持 Markdown 语法，图片可直接拖入或粘贴。"
              spellCheck={false}
            />
          ) : null}
          {mode !== 'edit' ? (
            <div ref={previewRef} className="editor-preview" onScroll={onPreviewScroll}>
              {html ? (
                <div className="prose" dangerouslySetInnerHTML={{ __html: html }} />
              ) : (
                <p className="editor-preview-empty">预览将在这里显示</p>
              )}
            </div>
          ) : null}
        </div>

        <div className="editor-status">
          <span>
            {wordCount} 字 · 约 {Math.max(1, Math.ceil(wordCount / 350))} 分钟阅读
          </span>
          <span>Ctrl/Cmd+S 保存 · Ctrl/Cmd+B/I/K 快捷格式 · 支持拖拽与粘贴图片</span>
          <button type="button" className="btn btn-primary btn-sm" onClick={() => void save()} disabled={saving}>
            {saving ? '保存中…' : '保存文章'}
          </button>
        </div>
      </div>
    </div>
  );
}
