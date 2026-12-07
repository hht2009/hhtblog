'use client';

import { Fragment } from 'react';

export type EditorMode = 'edit' | 'split' | 'preview';

export type ToolAction =
  | 'h1' | 'h2' | 'h3'
  | 'bold' | 'italic' | 'strike' | 'inline-code'
  | 'quote' | 'ul' | 'ol' | 'task'
  | 'link' | 'table' | 'codeblock' | 'hr'
  | 'undo' | 'redo';

interface ButtonDef {
  action: ToolAction;
  label: string;
  title: string;
}

const GROUPS: ButtonDef[][] = [
  [
    { action: 'h1', label: 'H1', title: '一级标题' },
    { action: 'h2', label: 'H2', title: '二级标题' },
    { action: 'h3', label: 'H3', title: '三级标题' },
  ],
  [
    { action: 'bold', label: 'B', title: '加粗 (Ctrl/Cmd+B)' },
    { action: 'italic', label: 'I', title: '斜体 (Ctrl/Cmd+I)' },
    { action: 'strike', label: 'S', title: '删除线' },
    { action: 'inline-code', label: '</>', title: '行内代码' },
  ],
  [
    { action: 'quote', label: '❝', title: '引用' },
    { action: 'ul', label: '•', title: '无序列表' },
    { action: 'ol', label: '1.', title: '有序列表' },
    { action: 'task', label: '☑', title: '任务列表' },
  ],
  [
    { action: 'link', label: '链接', title: '插入链接 (Ctrl/Cmd+K)' },
    { action: 'table', label: '表格', title: '插入表格' },
    { action: 'codeblock', label: '代码块', title: '插入代码块' },
    { action: 'hr', label: '分割线', title: '插入分割线' },
  ],
  [
    { action: 'undo', label: '撤销', title: '撤销 (Ctrl/Cmd+Z)' },
    { action: 'redo', label: '重做', title: '重做 (Ctrl/Cmd+Y)' },
  ],
];

const MODES: { key: EditorMode; label: string; title: string }[] = [
  { key: 'edit', label: '编辑', title: '仅编辑' },
  { key: 'split', label: '分屏', title: '编辑与预览并排' },
  { key: 'preview', label: '预览', title: '仅预览' },
];

export default function EditorToolbar({
  mode,
  onModeChange,
  onAction,
  onUpload,
  uploading,
}: {
  mode: EditorMode;
  onModeChange: (mode: EditorMode) => void;
  onAction: (action: ToolAction) => void;
  onUpload: () => void;
  uploading: boolean;
}) {
  return (
    <div className="editor-toolbar" role="toolbar" aria-label="Markdown 编辑工具栏">
      {GROUPS.map((group, groupIndex) => (
        <Fragment key={groupIndex}>
          {group.map((button) => (
            <button
              key={button.action}
              type="button"
              className="tool-btn"
              title={button.title}
              aria-label={button.title}
              style={button.action === 'bold' ? { fontWeight: 700 } : undefined}
              onClick={() => onAction(button.action)}
              disabled={uploading}
            >
              {button.label}
            </button>
          ))}
          {groupIndex < GROUPS.length - 1 ? <span className="tool-sep" aria-hidden="true" /> : null}
        </Fragment>
      ))}

      <span className="toolbar-spacer" />

      <button
        type="button"
        className="tool-btn"
        title="上传图片（也可拖拽或粘贴）"
        aria-label="上传图片"
        onClick={onUpload}
        disabled={uploading}
      >
        {uploading ? '上传中…' : '图片'}
      </button>

      <div className="mode-switch" role="group" aria-label="编辑模式">
        {MODES.map((item) => (
          <button
            key={item.key}
            type="button"
            className={mode === item.key ? 'active' : undefined}
            title={item.title}
            aria-pressed={mode === item.key}
            onClick={() => onModeChange(item.key)}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
