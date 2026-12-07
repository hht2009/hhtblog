---
title: Markdown 写作完全指南
date: 2026-12-04
tags: [教程, Markdown]
categories: [技术]
summary: 从标题到表格，一文掌握在这个博客里写作所需的全部 Markdown 语法。
cover: ""
draft: false
---

## 标题层级

使用 `#` 创建标题。二级和三级标题会自动进入右侧目录。

### 这是一个三级标题

正文中的文字可以直接书写，支持 **加粗**、*斜体*、~~删除线~~ 和 `行内代码`。

## 列表

无序列表：

- 第一项
- 第二项
  - 嵌套项
- 第三项

有序列表：

1. 打开管理后台
2. 点击「写文章」
3. 开始写作

任务列表：

- [x] 安装 Node.js
- [x] 启动项目
- [ ] 写出第一篇好文章

## 引用与分割线

> 好的文章不是写得漂亮，而是想得清楚。

---

## 代码块

```js
function greet(name) {
  console.log(`你好，${name}！`);
}
greet('hhtblog');
```

```python
def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
```

## 表格

| 功能 | 快捷键 | 说明 |
| :--- | :----- | :--- |
| 保存 | Ctrl/Cmd + S | 保存当前文章 |
| 加粗 | Ctrl/Cmd + B | 包裹选中文字 |
| 插入链接 | Ctrl/Cmd + K | 插入超链接 |

## 链接与图片

[这是一个链接](https://www.markdownguide.org/)

图片可以直接拖进编辑器，也可以粘贴上传。

## 小结

Markdown 的魅力在于：你关心内容，格式交给工具。
