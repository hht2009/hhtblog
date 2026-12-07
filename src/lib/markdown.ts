import GithubSlugger from 'github-slugger';
import rehypeAutolinkHeadings from 'rehype-autolink-headings';
import rehypeHighlight from 'rehype-highlight';
import rehypeSlug from 'rehype-slug';
import rehypeStringify from 'rehype-stringify';
import remarkGfm from 'remark-gfm';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import { unified } from 'unified';
import type { TocItem } from './types';

/** mdast 节点的最小结构，用于安全提取标题文本 */
interface MdNode {
  type?: string;
  value?: string;
  depth?: number;
  children?: MdNode[];
}

function textOf(node: MdNode): string {
  if (typeof node.value === 'string') return node.value;
  return (node.children || []).map(textOf).join('');
}

/**
 * 将 Markdown 编译为 HTML，并同步生成目录。
 * 不开启 raw HTML 直通，避免 XSS。
 */
export async function renderMarkdown(content: string): Promise<{ html: string; toc: TocItem[] }> {
  // 先用 remark 解析一次以提取目录；slugger 遍历全部标题，保证与 rehype-slug 的重复标题编号一致
  const mdast = unified().use(remarkParse).use(remarkGfm).parse(content) as unknown as MdNode;
  const slugger = new GithubSlugger();
  const toc: TocItem[] = [];
  for (const node of mdast.children || []) {
    if (node.type !== 'heading') continue;
    const text = textOf(node);
    const id = slugger.slug(text);
    if (node.depth === 2 || node.depth === 3) {
      toc.push({ id, text, level: node.depth });
    }
  }

  const file = await unified()
    .use(remarkParse)
    .use(remarkGfm)
    .use(remarkRehype)
    .use(rehypeSlug)
    .use(rehypeAutolinkHeadings, {
      behavior: 'append',
      properties: { className: ['heading-anchor'], ariaLabel: '锚点' },
      content: { type: 'text', value: '#' },
    })
    .use(rehypeHighlight, { detect: true })
    .use(rehypeStringify)
    .process(content);

  return { html: String(file), toc };
}
