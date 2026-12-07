/** 文章元数据（对应 Markdown frontmatter） */
export interface PostMeta {
  slug: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  tags: string[];
  categories: string[];
  summary: string;
  cover: string;
  draft: boolean;
  readingMinutes: number;
}

/** 完整文章 = 元数据 + Markdown 正文 */
export interface Post extends PostMeta {
  content: string;
}

/** 目录条目 */
export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

/** 站点配置 */
export interface SiteConfig {
  name: string;
  description: string;
  author: string;
  bio: string;
  avatar: string;
  nav: { label: string; href: string }[];
  social: { label: string; href: string }[];
  footer: string;
  /** ICP 备案号，例如：粤ICP备12345678号 */
  icp: string;
  /** ICP 备案查询链接，留空时默认工信部备案系统 */
  icpLink: string;
  /** 公安备案号，例如：粤公网安备 44030002000001号 */
  policeRecord: string;
  /** 公安备案查询链接，留空时按备案号自动推导 */
  policeLink: string;
}

/** 统一 API 返回结构 */
export interface ApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  /** 保存类接口返回的部署状态提示 */
  notice?: string;
}

/** 归档分组 */
export interface ArchiveGroup {
  year: string;
  posts: PostMeta[];
}

/** 站点统计概览 */
export interface SiteStats {
  posts: number;
  tags: number;
  categories: number;
  words: number;
  days: number;
}
