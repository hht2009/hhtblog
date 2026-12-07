import fs from 'node:fs';
import path from 'node:path';

export type StorageMode = 'local' | 'git';

export interface SaveResult {
  /** 是否成功写入本地文件系统（Serverless 只读环境通常为 false） */
  local: boolean;
  /** 是否成功提交到远端 Git 仓库 */
  remote: boolean;
  /** 是否已通知部署平台重新部署 */
  redeploy: boolean;
}

interface GitConfig {
  token: string;
  repo: string;
  branch: string;
}

/**
 * 内存覆盖层：写入时登记，读取时优先命中。
 * 作用：Serverless 环境下即使本地文件系统只读，当前实例也能立即看到刚保存的内容；
 * 重启后由新一次部署的仓库内容接管。
 */
const memoryStore = new Map<string, string | null>();

export function getMemoryStore(): ReadonlyMap<string, string | null> {
  return memoryStore;
}

function mark(relativePath: string, content: string | null): void {
  memoryStore.set(relativePath, content);
}

/** 统一读取：内存覆盖优先，其次本地文件 */
export function readText(relativePath: string): string | null {
  if (memoryStore.has(relativePath)) return memoryStore.get(relativePath) ?? null;
  try {
    return fs.readFileSync(path.join(process.cwd(), relativePath), 'utf8');
  } catch {
    return null;
  }
}

export function getStorageMode(): StorageMode {
  return process.env.HHTBLOG_STORAGE?.trim().toLowerCase() === 'git' ? 'git' : 'local';
}

function gitConfig(): GitConfig | null {
  const token = process.env.HHTBLOG_GITHUB_TOKEN?.trim();
  const repo = process.env.HHTBLOG_GITHUB_REPO?.trim();
  if (!token || !repo || !/^[^/\s]+\/[^/\s]+$/.test(repo)) return null;
  return {
    token,
    repo,
    branch: process.env.HHTBLOG_GITHUB_BRANCH?.trim() || 'main',
  };
}

/** 后台用于展示当前存储状态 */
export function getStorageInfo(): { mode: StorageMode; ready: boolean; label: string } {
  const mode = getStorageMode();
  const ready = mode === 'local' || gitConfig() !== null;
  return {
    mode,
    ready,
    label:
      mode === 'local'
        ? '本地文件系统（本地服务器 / Windows / Linux / 宝塔）'
        : ready
          ? `Git 仓库（${gitConfig()?.repo}）`
          : 'Git 模式未配置完整，写操作将失败',
  };
}

/** 图片在 Git 模式下使用 raw 链接，保证未重新部署前也能访问 */
export function getPublicImageUrl(fileName: string): string {
  const cfg = getStorageMode() === 'git' ? gitConfig() : null;
  return cfg
    ? `https://raw.githubusercontent.com/${cfg.repo}/${cfg.branch}/public/uploads/${fileName}`
    : `/uploads/${fileName}`;
}

async function ghRequest(
  relativePath: string,
  options?: { method?: string; body?: string; ref?: string },
): Promise<Response> {
  const cfg = gitConfig();
  if (!cfg) throw new Error('未配置 Git 仓库，请检查环境变量 HHTBLOG_GITHUB_REPO 与 HHTBLOG_GITHUB_TOKEN');
  const encoded = relativePath.split('/').map(encodeURIComponent).join('/');
  const query = options?.ref ? `?ref=${encodeURIComponent(options.ref)}` : '';
  return fetch(`https://api.github.com/repos/${cfg.repo}/contents/${encoded}${query}`, {
    method: options?.method || 'GET',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'Content-Type': 'application/json',
    },
    body: options?.body,
    cache: 'no-store',
    signal: AbortSignal.timeout(15000),
  });
}

async function remoteWrite(relativePath: string, base64: string, message: string): Promise<void> {
  const cfg = gitConfig();
  if (!cfg) throw new Error('未配置 Git 仓库');
  const current = await ghRequest(relativePath, { ref: cfg.branch });
  let sha: string | undefined;
  if (current.ok) {
    const data = (await current.json()) as { sha?: string };
    sha = data.sha;
  } else if (current.status !== 404) {
    throw new Error(`检查远端文件失败（${current.status}）`);
  }
  const response = await ghRequest(relativePath, {
    method: 'PUT',
    body: JSON.stringify({ message, content: base64, branch: cfg.branch, ...(sha ? { sha } : {}) }),
  });
  if (!response.ok) {
    const detail = (await response.text()).slice(0, 200);
    throw new Error(`提交到 Git 仓库失败（${response.status}）：${detail}`);
  }
}

async function remoteDelete(relativePath: string, message: string): Promise<void> {
  const cfg = gitConfig();
  if (!cfg) throw new Error('未配置 Git 仓库');
  const current = await ghRequest(relativePath, { ref: cfg.branch });
  if (current.status === 404) return;
  if (!current.ok) throw new Error(`检查远端文件失败（${current.status}）`);
  const data = (await current.json()) as { sha?: string };
  if (!data.sha) throw new Error('远端文件缺少 sha，无法删除');
  const response = await ghRequest(relativePath, {
    method: 'DELETE',
    body: JSON.stringify({ message, sha: data.sha, branch: cfg.branch }),
  });
  if (!response.ok) throw new Error(`从 Git 仓库删除失败（${response.status}）`);
}

/** 生成保存结果的用户可读提示 */
export function saveNotice(result: SaveResult): string {
  const parts: string[] = [];
  if (result.remote) parts.push('已提交到 Git 仓库');
  else if (result.local) parts.push('已保存到本地');
  if (result.redeploy) parts.push('已通知部署平台更新');
  return parts.length > 0 ? `${parts.join('，')}` : '已保存';
}

/** 通知部署平台重新部署（Vercel Deploy Hook / EdgeOne 等），未配置则跳过 */
async function triggerRedeploy(): Promise<boolean> {
  const hook = process.env.HHTBLOG_REDEPLOY_HOOK?.trim();
  if (!hook) return false;
  try {
    const response = await fetch(hook, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ source: 'hhtblog', event: 'content-update' }),
      cache: 'no-store',
      signal: AbortSignal.timeout(10000),
    });
    return response.ok;
  } catch {
    return false;
  }
}

function writeLocalText(relativePath: string, content: string): boolean {
  try {
    const absolute = path.join(process.cwd(), relativePath);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    const temp = `${absolute}.${process.pid}.tmp`;
    fs.writeFileSync(temp, content, 'utf8');
    fs.renameSync(temp, absolute);
    return true;
  } catch {
    // Serverless 只读文件系统：忽略，交由远端仓库处理
    return false;
  }
}

/** 保存文本：本地 + 内存 + 可选远端，最后通知部署平台 */
export async function persistText(
  relativePath: string,
  content: string,
  message: string,
): Promise<SaveResult> {
  const local = writeLocalText(relativePath, content);
  mark(relativePath, content);
  let remote = false;
  if (getStorageMode() === 'git') {
    await remoteWrite(relativePath, Buffer.from(content, 'utf8').toString('base64'), message);
    remote = true;
  }
  const redeploy = await triggerRedeploy();
  return { local, remote, redeploy };
}

/** 删除内容：本地 + 内存 + 可选远端，最后通知部署平台 */
export async function persistDelete(relativePath: string, message: string): Promise<SaveResult> {
  let local = false;
  try {
    fs.unlinkSync(path.join(process.cwd(), relativePath));
    local = true;
  } catch {
    // 文件不存在或只读，忽略
  }
  mark(relativePath, null);
  let remote = false;
  if (getStorageMode() === 'git') {
    await remoteDelete(relativePath, message);
    remote = true;
  }
  const redeploy = await triggerRedeploy();
  return { local, remote, redeploy };
}

/** 保存图片（二进制） */
export async function persistImage(
  fileName: string,
  buffer: Buffer,
  message: string,
): Promise<SaveResult & { url: string }> {
  const relativePath = `public/uploads/${fileName}`;
  let local = false;
  try {
    const absolute = path.join(process.cwd(), relativePath);
    fs.mkdirSync(path.dirname(absolute), { recursive: true });
    fs.writeFileSync(absolute, buffer);
    local = true;
  } catch {
    // 只读环境忽略
  }
  mark(relativePath, buffer.toString('base64'));
  let remote = false;
  if (getStorageMode() === 'git') {
    await remoteWrite(relativePath, buffer.toString('base64'), message);
    remote = true;
  }
  const redeploy = await triggerRedeploy();
  return { local, remote, redeploy, url: getPublicImageUrl(fileName) };
}
