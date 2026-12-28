import { z } from 'zod';

const richTextNodeTypes = [
  'doc',
  'paragraph',
  'heading',
  'text',
  'bulletList',
  'orderedList',
  'listItem',
  'blockquote',
  'codeBlock',
  'horizontalRule',
  'hardBreak',
  'image',
] as const;

const richTextMarkTypes = [
  'bold',
  'italic',
  'strike',
  'code',
  'underline',
  'link',
] as const;

export type RichTextMark = {
  type: (typeof richTextMarkTypes)[number];
  attrs?: Record<string, string | number | boolean | null>;
};

export type RichTextNode = {
  type: (typeof richTextNodeTypes)[number];
  text?: string;
  attrs?: Record<string, string | number | boolean | null>;
  marks?: RichTextMark[];
  content?: RichTextNode[];
};

const richTextMarkSchema = z.object({
  type: z.enum(richTextMarkTypes),
  attrs: z
    .record(
      z.string(),
      z.union([z.string(), z.number(), z.boolean(), z.null()]),
    )
    .optional(),
});

const richTextNodeSchema: z.ZodType<RichTextNode> = z.lazy(() =>
  z.object({
    type: z.enum(richTextNodeTypes),
    text: z.string().max(50_000).optional(),
    attrs: z
      .record(
        z.string(),
        z.union([z.string(), z.number(), z.boolean(), z.null()]),
      )
      .optional(),
    marks: z.array(richTextMarkSchema).max(8).optional(),
    content: z.array(richTextNodeSchema).max(2_000).optional(),
  }),
);

export const richTextDocumentSchema = z
  .object({
    type: z.literal('doc'),
    content: z.array(richTextNodeSchema).max(2_000),
  })
  .superRefine((document, context) => {
    let nodeCount = 0;
    const inspectNode = (node: RichTextNode) => {
      nodeCount += 1;
      if (nodeCount > 10_000) return;

      if (node.type === 'heading') {
        const level = node.attrs?.level;
        if (typeof level !== 'number' || level < 1 || level > 4) {
          context.addIssue({
            code: 'custom',
            message: 'Rich-text headings must use levels 1 through 4.',
          });
        }
      }

      if (node.type === 'image' && !isSafeContentUrl(node.attrs?.src)) {
        context.addIssue({
          code: 'custom',
          message: 'Rich-text images must use a safe HTTPS or local URL.',
        });
      }

      for (const mark of node.marks ?? []) {
        if (mark.type === 'link' && !isSafeLink(mark.attrs?.href)) {
          context.addIssue({
            code: 'custom',
            message: 'Rich-text links must use a safe URL.',
          });
        }
      }

      for (const child of node.content ?? []) inspectNode(child);
    };

    for (const node of document.content) inspectNode(node);
    if (nodeCount > 10_000) {
      context.addIssue({
        code: 'custom',
        message: 'Rich text exceeds the maximum number of nodes.',
      });
    }
  });

const lessonContentBlockSchema = z.discriminatedUnion('type', [
  z.object({
    id: z.string().uuid(),
    type: z.literal('richText'),
    content: richTextDocumentSchema,
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('image'),
    url: z.string().max(2_000).refine(isSafeContentUrl),
    alt: z.string().trim().min(1).max(500),
    caption: z.string().max(1_000).optional(),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('video'),
    url: z.string().max(2_000).refine(isSupportedVideoUrl),
    title: z.string().max(200).optional(),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('table'),
    title: z.string().max(200).optional(),
    headers: z.array(z.string().max(300)).min(1).max(10),
    rows: z.array(z.array(z.string().max(2_000)).min(1).max(10)).max(100),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('code'),
    language: z.string().trim().min(1).max(40),
    code: z.string().max(50_000),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('callout'),
    variant: z.enum(['info', 'tip', 'warning', 'definition']),
    title: z.string().max(200).optional(),
    content: z.string().trim().min(1).max(10_000),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('formula'),
    latex: z.string().trim().min(1).max(2_000),
    display: z.boolean(),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('flashcards'),
    cards: z
      .array(
        z.object({
          front: z.string().trim().min(1).max(1_000),
          back: z.string().trim().min(1).max(4_000),
        }),
      )
      .min(1)
      .max(50),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('model3d'),
    url: z.string().max(2_000).refine(isSafeContentUrl),
    format: z.enum(['glb', 'gltf']),
    alt: z.string().trim().min(1).max(500),
    fallbackImage: z.string().max(2_000).refine(isSafeContentUrl).optional(),
  }),
  z.object({
    id: z.string().uuid(),
    type: z.literal('resource'),
    title: z.string().trim().min(1).max(200),
    url: z.string().max(2_000).refine(isSafeContentUrl),
    description: z.string().max(1_000).optional(),
  }),
]);

export const lessonContentDocumentSchema = z
  .object({
    version: z.literal(1),
    blocks: z.array(lessonContentBlockSchema).max(500),
  })
  .superRefine((document, context) => {
    const ids = new Set<string>();
    document.blocks.forEach((block, index) => {
      if (ids.has(block.id)) {
        context.addIssue({
          code: 'custom',
          path: ['blocks', index, 'id'],
          message: 'Content block IDs must be unique.',
        });
      }
      ids.add(block.id);
    });
  });

export type LessonContentBlock = z.infer<typeof lessonContentBlockSchema>;
export type LessonContentDocument = z.infer<typeof lessonContentDocumentSchema>;
export type RichTextDocument = z.infer<typeof richTextDocumentSchema>;

export function isSafeContentUrl(value: unknown): value is string {
  if (typeof value !== 'string' || value.trim() !== value || !value) return false;
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) {
    return true;
  }

  try {
    return new URL(value).protocol === 'https:';
  } catch {
    return false;
  }
}

function isSafeLink(value: unknown): boolean {
  if (typeof value !== 'string' || value.trim() !== value || !value) return false;
  if (value.startsWith('/') && !value.startsWith('//') && !value.includes('\\')) {
    return true;
  }
  if (/^mailto:[^\s@]+@[^\s@]+\.[^\s@]+$/i.test(value)) return true;

  try {
    const protocol = new URL(value).protocol;
    return protocol === 'https:' || protocol === 'http:';
  } catch {
    return false;
  }
}

export function isSupportedVideoUrl(value: string): boolean {
  if (!isSafeContentUrl(value)) return false;
  try {
    const hostname = new URL(value).hostname.toLowerCase();
    return (
      hostname === 'youtu.be' ||
      hostname === 'youtube.com' ||
      hostname.endsWith('.youtube.com') ||
      hostname === 'youtube-nocookie.com' ||
      hostname.endsWith('.youtube-nocookie.com') ||
      hostname === 'vimeo.com' ||
      hostname.endsWith('.vimeo.com')
    );
  } catch {
    return false;
  }
}

export function emptyLessonContent(): LessonContentDocument {
  return { version: 1, blocks: [] };
}
