import { persistText, readText, type SaveResult } from './storage';
import type { SiteConfig } from './types';

const SITE_PATH = 'content/site.json';

export const DEFAULT_SITE: SiteConfig = {
  name: 'hhtblog',
  description: '一个简洁、强大、零外部依赖的 Markdown 博客系统',
  author: 'hhtblog 作者',
  bio: '记录技术、生活与思考。用 Markdown 写作，让内容回归本身。',
  avatar: '',
  nav: [
    { label: '首页', href: '/' },
    { label: '分类', href: '/categories' },
    { label: '标签', href: '/tags' },
    { label: '归档', href: '/archive' },
    { label: '关于', href: '/about' },
  ],
  social: [],
  footer: '© 2026 hhtblog · 用 Markdown 书写，用心记录',
  icp: '',
  icpLink: '',
  policeRecord: '',
  policeLink: '',
};

/** 从公安备案号中提取备案编码，用于生成默认查询链接 */
export function policeRecordCode(record: string): string {
  const matched = record.match(/\d{6,}/);
  return matched ? matched[0] : '';
}

/** 仅允许 http/https 链接，避免 javascript: 等协议注入 */
function safeExternalUrl(value: string, fallback: string): string {
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) ? trimmed : fallback;
}

/** 生成备案查询链接：用户自定义优先，否则按规范推导 */
export function resolveIcpLink(site: SiteConfig): string {
  return safeExternalUrl(site.icpLink, 'https://beian.miit.gov.cn/');
}

export function resolvePoliceLink(site: SiteConfig): string {
  if (site.policeLink.trim()) {
    return safeExternalUrl(site.policeLink, 'https://www.beian.gov.cn/');
  }
  const code = policeRecordCode(site.policeRecord);
  return code
    ? `https://www.beian.gov.cn/portal/registerSystemInfo?recordcode=${code}`
    : 'https://www.beian.gov.cn/';
}

/** 读取站点配置，字段缺失时使用默认值兜底 */
export function getSite(): SiteConfig {
  const raw = readText(SITE_PATH);
  if (!raw) return DEFAULT_SITE;
  try {
    const parsed = JSON.parse(raw) as Partial<SiteConfig>;
    return {
      name: typeof parsed.name === 'string' && parsed.name.trim() ? parsed.name : DEFAULT_SITE.name,
      description: typeof parsed.description === 'string' ? parsed.description : DEFAULT_SITE.description,
      author: typeof parsed.author === 'string' ? parsed.author : DEFAULT_SITE.author,
      bio: typeof parsed.bio === 'string' ? parsed.bio : DEFAULT_SITE.bio,
      avatar: typeof parsed.avatar === 'string' ? parsed.avatar : DEFAULT_SITE.avatar,
      nav: Array.isArray(parsed.nav) && parsed.nav.length ? parsed.nav : DEFAULT_SITE.nav,
      social: Array.isArray(parsed.social) ? parsed.social : DEFAULT_SITE.social,
      footer: typeof parsed.footer === 'string' ? parsed.footer : DEFAULT_SITE.footer,
      icp: typeof parsed.icp === 'string' ? parsed.icp : DEFAULT_SITE.icp,
      icpLink: typeof parsed.icpLink === 'string' ? parsed.icpLink : DEFAULT_SITE.icpLink,
      policeRecord: typeof parsed.policeRecord === 'string' ? parsed.policeRecord : DEFAULT_SITE.policeRecord,
      policeLink: typeof parsed.policeLink === 'string' ? parsed.policeLink : DEFAULT_SITE.policeLink,
    };
  } catch {
    return DEFAULT_SITE;
  }
}

export async function saveSite(site: SiteConfig): Promise<SaveResult> {
  return persistText(SITE_PATH, JSON.stringify(site, null, 2), '更新站点设置');
}
