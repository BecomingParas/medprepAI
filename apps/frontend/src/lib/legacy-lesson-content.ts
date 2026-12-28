import {
  isSafeContentUrl,
  isSupportedVideoUrl,
  type LessonContentBlock,
  type LessonContentDocument,
  type RichTextMark,
  type RichTextNode,
} from '@sass-project/shared';

type IdGenerator = () => string;

function createIdGenerator(seed: string): IdGenerator {
  let hash = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    hash ^= seed.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  let sequence = 0;
  const prefix = (hash >>> 0).toString(16).padStart(8, '0');
  return () =>
    `${prefix}-0000-4000-8000-${(sequence++).toString(16).padStart(12, '0')}`;
}

function richTextBlock(
  content: RichTextNode[],
  createId: IdGenerator,
): LessonContentBlock {
  return {
    id: createId(),
    type: 'richText',
    content: { type: 'doc', content },
  };
}

function textNode(text: string, marks?: RichTextMark[]): RichTextNode[] {
  return text ? [{ type: 'text', text, ...(marks?.length ? { marks } : {}) }] : [];
}

function parseInline(node: Node, marks: RichTextMark[] = []): RichTextNode[] {
  if (node.nodeType === Node.TEXT_NODE) {
    return textNode(node.textContent ?? '', marks);
  }
  if (!(node instanceof Element)) return [];

  const tag = node.tagName.toLowerCase();
  const markType =
    tag === 'strong' || tag === 'b'
      ? 'bold'
      : tag === 'em' || tag === 'i'
        ? 'italic'
        : tag === 'u'
          ? 'underline'
          : tag === 's' || tag === 'del'
            ? 'strike'
            : tag === 'code'
              ? 'code'
              : null;

  if (tag === 'br') return [{ type: 'hardBreak' }];
  if (tag === 'img') {
    const src = node.getAttribute('src') ?? '';
    return isSafeContentUrl(src)
      ? [
          {
            type: 'image',
            attrs: {
              src,
              alt: node.getAttribute('alt') ?? '',
              title: node.getAttribute('title') ?? '',
            },
          },
        ]
      : [];
  }

  const nextMarks = [...marks];
  if (markType) nextMarks.push({ type: markType });
  if (tag === 'a') {
    const href = node.getAttribute('href') ?? '';
    if (isSafeContentUrl(href)) {
      nextMarks.push({ type: 'link', attrs: { href } });
    }
  }

  return Array.from(node.childNodes).flatMap((child) =>
    parseInline(child, nextMarks),
  );
}

function parseHtmlBlock(
  element: Element,
  createId: IdGenerator,
): LessonContentBlock[] {
  const tag = element.tagName.toLowerCase();
  if (/^h[1-4]$/.test(tag)) {
    return [
      richTextBlock([
        {
          type: 'heading',
          attrs: { level: Number(tag[1]) },
          content: Array.from(element.childNodes).flatMap((node) =>
            parseInline(node),
          ),
        },
      ], createId),
    ];
  }

  if (tag === 'img') {
    const url = element.getAttribute('src') ?? '';
    const alt = element.getAttribute('alt') ?? '';
    return isSafeContentUrl(url) && alt.trim()
      ? [
          {
            id: createId(),
            type: 'image',
            url,
            alt,
            ...(element.getAttribute('title')
              ? { caption: element.getAttribute('title') ?? '' }
              : {}),
          },
        ]
      : [];
  }

  if (tag === 'iframe') {
    const url = element.getAttribute('src') ?? '';
    return isSupportedVideoUrl(url)
      ? [{ id: createId(), type: 'video', url }]
      : [];
  }

  if (tag === 'table') {
    const rows = Array.from(element.querySelectorAll('tr')).map((row) =>
      Array.from(row.querySelectorAll('th, td')).map(
        (cell) => cell.textContent?.trim() ?? '',
      ),
    );
    const headers = rows.shift();
    return headers?.length
      ? [{ id: createId(), type: 'table', headers, rows }]
      : [];
  }

  if (tag === 'ul' || tag === 'ol') {
    const items = Array.from(element.children)
      .filter((child) => child.tagName.toLowerCase() === 'li')
      .map((item) => ({
        type: 'listItem' as const,
        content: [
          {
            type: 'paragraph' as const,
            content: Array.from(item.childNodes).flatMap((node) =>
              parseInline(node),
            ),
          },
        ],
      }));
    return [
      richTextBlock([
        {
          type: tag === 'ul' ? 'bulletList' : 'orderedList',
          content: items,
        },
      ], createId),
    ];
  }

  if (tag === 'pre') {
    return [
      {
        id: createId(),
        type: 'code',
        language: 'text',
        code: element.textContent ?? '',
      },
    ];
  }

  if (tag === 'hr') {
    return [richTextBlock([{ type: 'horizontalRule' }], createId)];
  }

  const content = Array.from(element.childNodes).flatMap((node) =>
    parseInline(node),
  );
  return content.length
    ? [richTextBlock([{ type: 'paragraph', content }], createId)]
    : [];
}

function parseHtmlContent(
  content: string,
  createId: IdGenerator,
): LessonContentBlock[] {
  if (typeof DOMParser === 'undefined') {
    const text = content
      .replace(/<\s*br\s*\/?>/gi, '\n')
      .replace(/<\/(p|div|h[1-6]|li|tr)>/gi, '\n')
      .replace(/<[^>]*>/g, ' ')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>');
    return fromMarkdown(text, createId);
  }

  const parsed = new DOMParser().parseFromString(content, 'text/html');
  return Array.from(parsed.body.childNodes).flatMap((node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return node.textContent?.trim()
        ? [
            richTextBlock([
              { type: 'paragraph', content: textNode(node.textContent.trim()) },
            ], createId),
          ]
        : [];
    }
    return node instanceof Element ? parseHtmlBlock(node, createId) : [];
  });
}

function fromLegacyJson(
  content: string,
  createId: IdGenerator,
): LessonContentBlock[] | null {
  try {
    const value: unknown = JSON.parse(content);
    if (
      typeof value !== 'object' ||
      value === null ||
      !('sections' in value) ||
      !Array.isArray(value.sections)
    ) {
      return null;
    }

    return value.sections.flatMap((item) => {
      if (typeof item !== 'object' || item === null) return [];
      const section = item as { heading?: unknown; content?: unknown };
      const blocks: LessonContentBlock[] = [];
      if (typeof section.heading === 'string' && section.heading.trim()) {
        blocks.push(
          richTextBlock([
            {
              type: 'heading',
              attrs: { level: 2 },
              content: textNode(section.heading),
            },
          ], createId),
        );
      }
      if (typeof section.content === 'string' && section.content.trim()) {
        if (/<[a-z][\s\S]*>/i.test(section.content)) {
          blocks.push(...parseHtmlContent(section.content, createId));
        } else {
          blocks.push(
            richTextBlock([
              {
                type: 'paragraph',
                content: textNode(section.content),
              },
            ], createId),
          );
        }
      }
      return blocks;
    });
  } catch {
    return null;
  }
}

function fromMarkdown(
  content: string,
  createId: IdGenerator,
): LessonContentBlock[] {
  const blocks: LessonContentBlock[] = [];
  const lines = content.split(/\r?\n/);
  let paragraph: string[] = [];
  let listItems: string[] = [];

  const flushParagraph = () => {
    const value = paragraph.join(' ').trim();
    if (value) {
      blocks.push(
        richTextBlock([{ type: 'paragraph', content: textNode(value) }], createId),
      );
    }
    paragraph = [];
  };
  const flushList = () => {
    if (listItems.length) {
      blocks.push(
        richTextBlock([
          {
            type: 'bulletList',
            content: listItems.map((text) => ({
              type: 'listItem',
              content: [
                { type: 'paragraph', content: textNode(text) },
              ],
            })),
          },
        ], createId),
      );
    }
    listItems = [];
  };

  for (const line of lines) {
    const heading = /^(#{1,4})\s+(.+)$/.exec(line.trim());
    const listItem = /^\s*[-*+]\s+(.+)$/.exec(line);
    if (heading) {
      flushParagraph();
      flushList();
      blocks.push(
        richTextBlock([
          {
            type: 'heading',
            attrs: { level: heading[1].length },
            content: textNode(heading[2]),
          },
        ], createId),
      );
    } else if (listItem) {
      flushParagraph();
      listItems.push(listItem[1]);
    } else if (!line.trim()) {
      flushParagraph();
      flushList();
    } else {
      flushList();
      paragraph.push(line.trim());
    }
  }
  flushParagraph();
  flushList();
  return blocks;
}

export function legacyContentToDocument(
  content: string | null | undefined,
): LessonContentDocument {
  if (!content?.trim()) return { version: 1, blocks: [] };

  const createId = createIdGenerator(content);
  const legacyJson = fromLegacyJson(content, createId);
  if (legacyJson) return { version: 1, blocks: legacyJson };

  if (/<[a-z][\s\S]*>/i.test(content)) {
    return { version: 1, blocks: parseHtmlContent(content, createId) };
  }

  return { version: 1, blocks: fromMarkdown(content, createId) };
}
