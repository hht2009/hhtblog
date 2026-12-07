import type { ApiResult, Post, SiteConfig } from './types';

export interface DetailedResult<T> {
  data: T;
  notice?: string;
}

/** 统一请求封装：解析 ApiResult，失败时抛出可读错误 */
export async function apiRequestDetailed<T>(
  url: string,
  init?: RequestInit,
): Promise<DetailedResult<T>> {
  let response: Response;
  try {
    response = await fetch(url, {
      ...init,
      headers: {
        ...(init?.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
        ...(init?.headers || {}),
      },
      cache: 'no-store',
    });
  } catch {
    throw new Error('无法连接到服务器，请检查网络或开发服务器是否已启动');
  }

  let result: ApiResult<T>;
  try {
    result = (await response.json()) as ApiResult<T>;
  } catch {
    throw new Error('服务器返回了无法解析的内容');
  }

  if (!response.ok || !result.ok) {
    throw new Error(result.error || `请求失败（${response.status}）`);
  }
  return { data: result.data as T, notice: result.notice };
}

export async function apiRequest<T>(url: string, init?: RequestInit): Promise<T> {
  return (await apiRequestDetailed<T>(url, init)).data;
}

export const api = {
  listPosts: () => apiRequest<Post[]>('/api/posts'),
  getPost: (slug: string) => apiRequest<Post>(`/api/posts/${encodeURIComponent(slug)}`),
  createPost: (post: Post) =>
    apiRequestDetailed<Post>('/api/posts', { method: 'POST', body: JSON.stringify(post) }),
  updatePost: (slug: string, post: Post) =>
    apiRequestDetailed<Post>(`/api/posts/${encodeURIComponent(slug)}`, {
      method: 'PUT',
      body: JSON.stringify(post),
    }),
  deletePost: (slug: string) =>
    apiRequestDetailed<null>(`/api/posts/${encodeURIComponent(slug)}`, { method: 'DELETE' }),
  uploadImage: (file: File) => {
    const form = new FormData();
    form.append('file', file);
    return apiRequestDetailed<{ url: string }>('/api/upload', { method: 'POST', body: form });
  },
  getSite: () => apiRequest<SiteConfig>('/api/site'),
  saveSite: (site: SiteConfig) =>
    apiRequestDetailed<SiteConfig>('/api/site', { method: 'PUT', body: JSON.stringify(site) }),
  login: (password: string) =>
    apiRequestDetailed<{ authenticated: boolean }>('/api/auth', {
      method: 'POST',
      body: JSON.stringify({ password }),
    }),
  logout: () => apiRequestDetailed<null>('/api/auth', { method: 'DELETE' }),
};
