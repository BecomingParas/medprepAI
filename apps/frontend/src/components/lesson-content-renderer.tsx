'use client';

import { useMemo } from 'react';
import {
  isSupportedVideoUrl,
  type LessonContentBlock,
  type LessonContentDocument,
  type RichTextNode,
} from '@sass-project/shared';
import { TiptapEditor } from '@/components/tiptap-editor';

type HeadingLink = { id: string; level: number; text: string };

function textContent(node: RichTextNode): string {
  return `${node.text ?? ''}${node.content?.map(textContent).join('') ?? ''}`;
}

function prepareRichText(block: Extract<LessonContentBlock, { type: 'richText' }>) {
  const headings: HeadingLink[] = [];
  let headingNumber = 0;

  const addIds = (node: RichTextNode): RichTextNode => {
    const content = node.content?.map(addIds);
    if (node.type !== 'heading') {
      return { ...node, ...(content ? { content } : {}) };
    }

    const id = `lesson-${block.id}-heading-${headingNumber++}`;
    const level = Number(node.attrs?.level ?? 2);
    headings.push({ id, level, text: textContent(node).trim() });
    return {
      ...node,
      attrs: { ...node.attrs, id },
      ...(content ? { content } : {}),
    };
  };

  const content = block.content.content.map(addIds);
  return { document: { ...block.content, content }, headings };
}

function videoEmbedUrl(url: string): string | null {
  if (!isSupportedVideoUrl(url)) return null;
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    if (host === 'youtu.be') {
      return `https://www.youtube-nocookie.com/embed/${parsed.pathname.slice(1)}`;
    }
    if (host === 'youtube.com' || host.endsWith('.youtube.com')) {
      const videoId = parsed.searchParams.get('v') ?? parsed.pathname.split('/').filter(Boolean).pop();
      return videoId ? `https://www.youtube-nocookie.com/embed/${videoId}` : null;
    }
    if (host === 'vimeo.com' || host.endsWith('.vimeo.com')) {
      const videoId = parsed.pathname.split('/').filter(Boolean).pop();
      return videoId ? `https://player.vimeo.com/video/${videoId}` : null;
    }
  } catch {
    return null;
  }
  return null;
}

function ContentBlock({ block }: { block: LessonContentBlock }) {
  switch (block.type) {
    case 'richText': {
      const prepared = prepareRichText(block);
      return (
        <div className="space-y-4">
          <TiptapEditor
            content={prepared.document}
            editable={false}
            className="border-0 bg-transparent"
          />
          {prepared.headings.length > 0 ? (
            <div className="sr-only" aria-hidden="true">
              {prepared.headings.map((heading) => (
                <span key={heading.id}>{heading.text}</span>
              ))}
            </div>
          ) : null}
        </div>
      );
    }
    case 'image':
      return (
        <figure className="my-6">
          <img
            src={block.url}
            alt={block.alt}
            className="mx-auto max-h-[36rem] rounded-lg object-contain"
          />
          {block.caption ? (
            <figcaption className="mt-2 text-center text-sm text-muted-foreground">
              {block.caption}
            </figcaption>
          ) : null}
        </figure>
      );
    case 'video': {
      const embedUrl = videoEmbedUrl(block.url);
      return embedUrl ? (
        <div className="my-6 aspect-video overflow-hidden rounded-lg border">
          <iframe
            src={embedUrl}
            title={block.title ?? 'Lesson video'}
            className="h-full w-full"
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : (
        <a href={block.url} target="_blank" rel="noreferrer" className="underline">
          Open lesson video
        </a>
      );
    }
    case 'table':
      return (
        <div className="my-6 overflow-x-auto">
          {block.title ? <h3 className="mb-2 font-semibold">{block.title}</h3> : null}
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr>
                {block.headers.map((header, index) => (
                  <th key={`${index}-${header}`} className="border bg-muted px-3 py-2 text-left">
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {block.headers.map((_, cellIndex) => (
                    <td key={cellIndex} className="border px-3 py-2">
                      {row[cellIndex] ?? ''}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'code':
      return (
        <pre className="my-6 overflow-x-auto rounded-lg bg-muted p-4 text-sm">
          <code className={`language-${block.language}`}>{block.code}</code>
        </pre>
      );
    case 'callout':
      return (
        <aside
          className={`my-6 rounded-lg border-l-4 p-4 ${
            block.variant === 'warning'
              ? 'border-amber-500 bg-amber-500/10'
              : block.variant === 'definition'
                ? 'border-violet-500 bg-violet-500/10'
                : block.variant === 'tip'
                  ? 'border-emerald-500 bg-emerald-500/10'
                  : 'border-primary bg-primary/5'
          }`}
        >
          {block.title ? <h3 className="mb-1 font-semibold">{block.title}</h3> : null}
          <p className="whitespace-pre-wrap text-sm leading-6">{block.content}</p>
        </aside>
      );
    case 'formula':
      return (
        <div className={block.display ? 'my-6 text-center' : 'inline'}>
          <code className="rounded bg-muted px-2 py-1 font-mono">{block.latex}</code>
        </div>
      );
    case 'flashcards':
      return (
        <div className="my-6 grid gap-3 sm:grid-cols-2">
          {block.cards.map((card, index) => (
            <details key={`${block.id}-${index}`} className="rounded-lg border p-4">
              <summary className="cursor-pointer font-medium">{card.front}</summary>
              <p className="mt-3 whitespace-pre-wrap text-sm text-muted-foreground">
                {card.back}
              </p>
            </details>
          ))}
        </div>
      );
    case 'model3d':
      return (
        <figure className="my-6 rounded-lg border p-4 text-center">
          {block.fallbackImage ? (
            <img
              src={block.fallbackImage}
              alt={block.alt}
              className="mx-auto max-h-96 rounded object-contain"
            />
          ) : (
            <p className="py-12 text-sm text-muted-foreground">
              3D preview is unavailable in this reader. Open the model to view it in a
              compatible viewer.
            </p>
          )}
          <a
            href={block.url}
            target="_blank"
            rel="noreferrer"
            className="mt-3 inline-block text-sm font-medium text-primary underline"
          >
            Open 3D model ({block.format.toUpperCase()})
          </a>
          <figcaption className="mt-1 text-xs text-muted-foreground">
            {block.alt}
          </figcaption>
        </figure>
      );
    case 'resource':
      return (
        <a
          href={block.url}
          target="_blank"
          rel="noreferrer"
          className="my-3 block rounded-lg border p-4 hover:bg-muted/30"
        >
          <span className="font-medium text-primary underline">{block.title}</span>
          {block.description ? (
            <span className="mt-1 block text-sm text-muted-foreground">
              {block.description}
            </span>
          ) : null}
        </a>
      );
  }
}

export function LessonContentRenderer({
  document,
  showTableOfContents = false,
}: {
  document: LessonContentDocument;
  showTableOfContents?: boolean;
}) {
  const preparedBlocks = useMemo(
    () =>
      document.blocks.map((block) => ({
        block,
        richText: block.type === 'richText' ? prepareRichText(block) : null,
      })),
    [document],
  );
  const headings = preparedBlocks.flatMap((item) => item.richText?.headings ?? []);

  return (
    <div className="space-y-6">
      {showTableOfContents && headings.length ? (
        <nav aria-label="Lesson table of contents" className="rounded-lg border p-4">
          <h2 className="font-semibold">In this lesson</h2>
          <ol className="mt-2 space-y-1 text-sm">
            {headings.map((heading) => (
              <li
                key={heading.id}
                style={{ marginLeft: Math.min(heading.level - 1, 3) * 12 }}
              >
                <a href={`#${heading.id}`} className="text-primary hover:underline">
                  {heading.text}
                </a>
              </li>
            ))}
          </ol>
        </nav>
      ) : null}
      {preparedBlocks.map(({ block, richText }) =>
        richText ? (
          <div key={block.id} className="space-y-4">
            <TiptapEditor
              content={richText.document}
              editable={false}
              className="border-0 bg-transparent"
            />
          </div>
        ) : (
          <ContentBlock key={block.id} block={block} />
        ),
      )}
    </div>
  );
}
