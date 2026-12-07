import fs from 'node:fs';
import path from 'node:path';
import matter from 'gray-matter';
import {
  getMemoryStore,
  persistDelete,
  persistText,
  readText,
  type SaveResult,
} from './storage';
import type { ArchiveGroup, Post, PostMeta, SiteStats } from './types';

const POSTS_DIR = path.join(process.cwd(), 'content', 'posts');
/** slug 白名单：字母/数字开头，仅允许字母数字、横线、下划线，杜绝目录穿越 */
const SLUG_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;

export function isValidSlug(slug: string): boolean {
  return SLUG_PATTERN.test(slug) && !slug.includes('..');
}

function normalizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item) => item.trim());
  }
  if (typeof value === 'string' && value.trim()) {
    return value.split(/[,，]/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

function normalizeDate(value: unknown): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'string') {
    const matched = value.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (matched) return `${matched[1]}-${matched[2]}-${matched[3]}`;
  }
  return new Date().toISOString().slice(0, 10);
}

/** 从正文提取纯文本摘要，供列表页展示 */
function excerpt(content: string, length = 120): string {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_`~|[\]()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > length ? `${plain.slice(0, length)}…` : plain;
}

/** 中文按字符、英文按单词估算阅读时长（约 350 字/分钟） */
export function estimateReadingMinutes(content: string): number {
  const plain = content
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`[^`]*`/g, ' ')
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[#>*_~|-]/g, ' ');
  const chinese = (plain.match(/[\u4e00-\u9fa5]/g) || []).length;
  const english = (plain.match(/[a-zA-Z0-9]+/g) || []).length;
  return Math.max(1, Math.ceil((chinese + english) / 350));
}

function parsePost(slug: string, includeDrafts: boolean): Post | null {
  if (!isValidSlug(slug)) return null;
  const raw = readText(`content/posts/${slug}.md`);
  if (!raw) return null;
  try {
    const { data, content } = matter(raw);
    const draft = data.draft === true;
    if (draft && !includeDrafts) return null;
    const meta: PostMeta = {
      slug,
      title: typeof data.title === 'string' && data.title.trim() ? data.title.trim() : slug,
      date: normalizeDate(data.date),
      tags: normalizeStringArray(data.tags),
      categories: normalizeStringArray(data.categories),
      summary:
        typeof data.summary === 'string' && data.summary.trim()
          ? data.summary.trim()
          : excerpt(content),
      cover: typeof data.cover === 'string' ? data.cover.trim() : '',
      draft,
      readingMinutes: estimateReadingMinutes(content),
    };
    return { ...meta, content: content.trim() };
  } catch {
    // 单篇损坏不应导致整站崩溃
    return null;
  }
}

/** 合并本地目录与内存覆盖层，支持 Serverless 下的即时新增/删除 */
export function getAllPosts(includeDrafts = false): Post[] {
  const slugs = new Set<string>();
  try {
    fs.mkdirSync(POSTS_DIR, { recursive: true });
    for (const file of fs.readdirSync(POSTS_DIR)) {
      if (file.toLowerCase().endsWith('.md')) slugs.add(file.replace(/\.md$/i, ''));
    }
  } catch {
    // 只读文件系统：完全依赖内存覆盖层
  }
  for (const [relative, content] of getMemoryStore()) {
    if (!relative.startsWith('content/posts/') || !relative.endsWith('.md')) continue;
    const slug = path.basename(relative, '.md');
    if (content === null) slugs.delete(slug);
    else slugs.add(slug);
  }

  return [...slugs]
    .filter(isValidSlug)
    .map((slug) => parsePost(slug, includeDrafts))
    .filter((post): post is Post => post !== null)
    .sort((a, b) => b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));
}

export function getPostBySlug(slug: string, includeDrafts = false): Post | null {
  return parsePost(slug, includeDrafts);
}

export function getPostMetaList(includeDrafts = false): PostMeta[] {
  return getAllPosts(includeDrafts).map((post) => {
    const meta: PostMeta = { ...post };
    delete (meta as Partial<Post>).content;
    return meta;
  });
}

export function getAllTags(): { name: string; count: number }[] {
  const counter = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const tag of post.tags) counter.set(tag, (counter.get(tag) || 0) + 1);
  }
  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

export function getAllCategories(): { name: string; count: number }[] {
  const counter = new Map<string, number>();
  for (const post of getAllPosts()) {
    for (const category of post.categories) counter.set(category, (counter.get(category) || 0) + 1);
  }
  return [...counter.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name));
}

/** 站点统计概览：文章数、标签/分类数、总字数、运营天数 */
export function getSiteStats(): SiteStats {
  const all = getAllPosts();
  const words = all.reduce((sum, post) => {
    const plain = post.content.replace(/\s+/g, '');
    return sum + plain.length;
  }, 0);
  const tagSet = new Set<string>();
  const categorySet = new Set<string>();
  let earliest = '';
  for (const post of all) {
    post.tags.forEach((tag) => tagSet.add(tag));
    post.categories.forEach((category) => categorySet.add(category));
    if (!earliest || post.date < earliest) earliest = post.date;
  }
  const days = earliest ? Math.max(1, Math.floor((Date.now() - new Date(earliest).getTime()) / 86400000)) : 0;
  return {
    posts: all.length,
    tags: tagSet.size,
    categories: categorySet.size,
    words,
    days,
  };
}

/** 相关文章：按共享标签/分类数量排序，至少取同标签的，最多 limit 篇 */
export function getRelatedPosts(slug: string, limit = 3): PostMeta[] {
  const current = getPostBySlug(slug);
  if (!current) return [];
  const others = getPostMetaList().filter((post) => post.slug !== slug);
  const scored = others
    .map((post) => {
      const sharedTags = post.tags.filter((tag) => current.tags.includes(tag)).length;
      const sharedCategories = post.categories.filter((category) => current.categories.includes(category)).length;
      return { post, score: sharedTags * 2 + sharedCategories };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || b.post.date.localeCompare(a.post.date));
  return scored.slice(0, limit).map((item) => item.post);
}

export function getArchives(): ArchiveGroup[] {
  const groups = new Map<string, PostMeta[]>();
  for (const post of getPostMetaList()) {
    const year = post.date.slice(0, 4);
    const list = groups.get(year) || [];
    list.push(post);
    groups.set(year, list);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([year, posts]) => ({ year, posts }));
}

export function searchPosts(keyword: string, includeDrafts = false): PostMeta[] {
  const query = keyword.trim().toLowerCase();
  if (!query) return [];
  return getAllPosts(includeDrafts)
    .filter((post) =>
      [post.title, post.summary, post.content, post.tags.join(' '), post.categories.join(' ')]
        .join(' ')
        .toLowerCase()
        .includes(query),
    )
    .map((post) => {
      const meta: PostMeta = { ...post };
      delete (meta as Partial<Post>).content;
      return meta;
    });
}

/** 校验并规范化来自管理后台的文章输入 */
export function normalizePostInput(input: unknown): Post | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Record<string, unknown>;
  const slug = typeof raw.slug === 'string' ? raw.slug.trim() : '';
  const title = typeof raw.title === 'string' ? raw.title.trim() : '';
  if (!isValidSlug(slug) || !title) return null;

  const content = typeof raw.content === 'string' ? raw.content : '';
  const stringList = (value: unknown): string[] =>
    Array.isArray(value)
      ? value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((item) => item.trim())
      : [];

  return {
    slug,
    title,
    date:
      typeof raw.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(raw.date)
        ? raw.date
        : new Date().toISOString().slice(0, 10),
    tags: stringList(raw.tags),
    categories: stringList(raw.categories),
    summary: typeof raw.summary === 'string' ? raw.summary.trim() : '',
    cover: typeof raw.cover === 'string' ? raw.cover.trim() : '',
    draft: raw.draft === true,
    readingMinutes: estimateReadingMinutes(content),
    content,
  };
}

export function serializePost(post: Post): string {
  const { content, slug: _slug, readingMinutes: _readingMinutes, ...meta } = post;
  return matter.stringify(content, {
    title: meta.title,
    date: meta.date,
    tags: meta.tags,
    categories: meta.categories,
    summary: meta.summary,
    cover: meta.cover,
    draft: meta.draft,
  });
}

export async function writePost(post: Post): Promise<SaveResult> {
  if (!isValidSlug(post.slug)) throw new Error('非法的文章标识（仅允许字母、数字、横线、下划线）');
  return persistText(
    `content/posts/${post.slug}.md`,
    serializePost(post),
    `更新文章：${post.title}`,
  );
}

export async function deletePost(slug: string): Promise<SaveResult> {
  if (!isValidSlug(slug)) throw new Error('非法的文章标识');
  const post = getPostBySlug(slug, true);
  if (!post) throw new Error('文章不存在');
  return persistDelete(`content/posts/${slug}.md`, `删除文章：${post.title}`);
}
