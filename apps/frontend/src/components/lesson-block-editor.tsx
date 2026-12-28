'use client';

import {
  ArrowDown,
  ArrowUp,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  type LessonContentBlock,
  type LessonContentDocument,
} from '@sass-project/shared';
import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { TiptapEditor } from '@/components/tiptap-editor';

type BlockType = LessonContentBlock['type'];

const addableBlocks: Array<{ type: BlockType; label: string }> = [
  { type: 'richText', label: 'Rich text' },
  { type: 'image', label: 'Image' },
  { type: 'video', label: 'Video' },
  { type: 'table', label: 'Table' },
  { type: 'code', label: 'Code' },
  { type: 'callout', label: 'Callout' },
  { type: 'formula', label: 'Formula' },
  { type: 'flashcards', label: 'Flashcards' },
  { type: 'model3d', label: '3D model' },
  { type: 'resource', label: 'Resource link' },
];

function createBlock(type: BlockType): LessonContentBlock {
  const id = crypto.randomUUID();
  switch (type) {
    case 'richText':
      return {
        id,
        type,
        content: {
          type: 'doc',
          content: [{ type: 'paragraph', content: [] }],
        },
      };
    case 'image':
      return { id, type, url: '', alt: '' };
    case 'video':
      return { id, type, url: '' };
    case 'table':
      return { id, type, headers: ['Column 1', 'Column 2'], rows: [['', '']] };
    case 'code':
      return { id, type, language: 'text', code: '' };
    case 'callout':
      return { id, type, variant: 'info', title: '', content: '' };
    case 'formula':
      return { id, type, latex: '', display: true };
    case 'flashcards':
      return { id, type, cards: [{ front: '', back: '' }] };
    case 'model3d':
      return { id, type, url: '', format: 'glb', alt: '' };
    case 'resource':
      return { id, type, title: '', url: '' };
  }
}

function Field({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

function BlockFields({
  block,
  onChange,
}: {
  block: LessonContentBlock;
  onChange: (block: LessonContentBlock) => void;
}) {
  switch (block.type) {
    case 'richText':
      return (
        <TiptapEditor
          content={block.content}
          onChange={(content) => onChange({ ...block, content })}
          placeholder="Write theory, explanations, examples, and lists..."
        />
      );
    case 'image':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Image URL">
            <Input
              value={block.url}
              onChange={(event) => onChange({ ...block, url: event.target.value })}
              placeholder="https://..."
            />
          </Field>
          <Field label="Alt text">
            <Input
              value={block.alt}
              onChange={(event) => onChange({ ...block, alt: event.target.value })}
              placeholder="Describe the image for accessibility"
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Caption (optional)">
              <Input
                value={block.caption ?? ''}
                onChange={(event) =>
                  onChange({ ...block, caption: event.target.value })
                }
              />
            </Field>
          </div>
        </div>
      );
    case 'video':
      return (
        <Field label="YouTube or Vimeo URL">
          <Input
            value={block.url}
            onChange={(event) => onChange({ ...block, url: event.target.value })}
            placeholder="https://www.youtube.com/watch?v=..."
          />
        </Field>
      );
    case 'table':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Title (optional)">
            <Input
              value={block.title ?? ''}
              onChange={(event) => onChange({ ...block, title: event.target.value })}
            />
          </Field>
          <Field label="Column headings (one per line)">
            <Textarea
              value={block.headers.join('\n')}
              onChange={(event) =>
                onChange({
                  ...block,
                  headers: event.target.value.split('\n'),
                  rows: block.rows.map((row) =>
                    block.headers.map((_, index) => row[index] ?? ''),
                  ),
                })
              }
              rows={3}
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Rows (cells separated by |)">
              <Textarea
                value={block.rows.map((row) => row.join(' | ')).join('\n')}
                onChange={(event) =>
                  onChange({
                    ...block,
                    rows: event.target.value
                      .split('\n')
                      .map((row) => row.split('|').map((cell) => cell.trim())),
                  })
                }
                rows={5}
                placeholder="Cell 1 | Cell 2"
              />
            </Field>
          </div>
        </div>
      );
    case 'code':
      return (
        <div className="space-y-4">
          <Field label="Language">
            <Input
              value={block.language}
              onChange={(event) =>
                onChange({ ...block, language: event.target.value })
              }
              placeholder="typescript, python, text..."
            />
          </Field>
          <Field label="Code">
            <Textarea
              value={block.code}
              onChange={(event) => onChange({ ...block, code: event.target.value })}
              rows={8}
              className="font-mono"
            />
          </Field>
        </div>
      );
    case 'callout':
      return (
        <div className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Style">
              <Select
                value={block.variant}
                onValueChange={(variant: typeof block.variant) =>
                  onChange({ ...block, variant })
                }
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="info">Information</SelectItem>
                  <SelectItem value="tip">Tip</SelectItem>
                  <SelectItem value="warning">Warning</SelectItem>
                  <SelectItem value="definition">Definition</SelectItem>
                </SelectContent>
              </Select>
            </Field>
            <Field label="Title (optional)">
              <Input
                value={block.title ?? ''}
                onChange={(event) => onChange({ ...block, title: event.target.value })}
              />
            </Field>
          </div>
          <Field label="Content">
            <Textarea
              value={block.content}
              onChange={(event) => onChange({ ...block, content: event.target.value })}
              rows={4}
            />
          </Field>
        </div>
      );
    case 'formula':
      return (
        <div className="space-y-4">
          <Field label="LaTeX formula">
            <Input
              value={block.latex}
              onChange={(event) => onChange({ ...block, latex: event.target.value })}
              placeholder="E = mc^2"
            />
          </Field>
          <Field label="Display">
            <Select
              value={block.display ? 'display' : 'inline'}
              onValueChange={(value) =>
                onChange({ ...block, display: value === 'display' })
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="display">Centered block</SelectItem>
                <SelectItem value="inline">Inline</SelectItem>
              </SelectContent>
            </Select>
          </Field>
        </div>
      );
    case 'flashcards':
      return (
        <div className="space-y-4">
          {block.cards.map((card, index) => (
            <div key={`${block.id}-${index}`} className="grid gap-3 rounded-md border p-3 md:grid-cols-2">
              <Field label={`Card ${index + 1} — front`}>
                <Textarea
                  value={card.front}
                  onChange={(event) =>
                    onChange({
                      ...block,
                      cards: block.cards.map((item, cardIndex) =>
                        cardIndex === index ? { ...item, front: event.target.value } : item,
                      ),
                    })
                  }
                  rows={2}
                />
              </Field>
              <Field label="Back">
                <Textarea
                  value={card.back}
                  onChange={(event) =>
                    onChange({
                      ...block,
                      cards: block.cards.map((item, cardIndex) =>
                        cardIndex === index ? { ...item, back: event.target.value } : item,
                      ),
                    })
                  }
                  rows={2}
                />
              </Field>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="md:col-span-2 md:justify-self-end"
                onClick={() =>
                  onChange({
                    ...block,
                    cards: block.cards.filter((_, cardIndex) => cardIndex !== index),
                  })
                }
                disabled={block.cards.length === 1}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Remove card
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onChange({ ...block, cards: [...block.cards, { front: '', back: '' }] })}
            disabled={block.cards.length >= 50}
          >
            <Plus className="mr-2 h-4 w-4" /> Add flashcard
          </Button>
        </div>
      );
    case 'model3d':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Model URL">
            <Input
              value={block.url}
              onChange={(event) => onChange({ ...block, url: event.target.value })}
              placeholder="https://.../model.glb"
            />
          </Field>
          <Field label="Format">
            <Select
              value={block.format}
              onValueChange={(format: typeof block.format) =>
                onChange({ ...block, format })
              }
            >
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="glb">GLB</SelectItem>
                <SelectItem value="gltf">GLTF</SelectItem>
              </SelectContent>
            </Select>
          </Field>
          <Field label="Accessible description">
            <Input
              value={block.alt}
              onChange={(event) => onChange({ ...block, alt: event.target.value })}
            />
          </Field>
          <Field label="Fallback image URL (optional)">
            <Input
              value={block.fallbackImage ?? ''}
              onChange={(event) =>
                onChange({ ...block, fallbackImage: event.target.value || undefined })
              }
            />
          </Field>
        </div>
      );
    case 'resource':
      return (
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Resource title">
            <Input
              value={block.title}
              onChange={(event) => onChange({ ...block, title: event.target.value })}
            />
          </Field>
          <Field label="URL">
            <Input
              value={block.url}
              onChange={(event) => onChange({ ...block, url: event.target.value })}
              placeholder="https://..."
            />
          </Field>
          <div className="md:col-span-2">
            <Field label="Description (optional)">
              <Input
                value={block.description ?? ''}
                onChange={(event) =>
                  onChange({ ...block, description: event.target.value })
                }
              />
            </Field>
          </div>
        </div>
      );
  }
}

export function LessonBlockEditor({
  document,
  onChange,
}: {
  document: LessonContentDocument;
  onChange: (document: LessonContentDocument) => void;
}) {
  const setBlock = (index: number, block: LessonContentBlock) => {
    const blocks = [...document.blocks];
    blocks[index] = block;
    onChange({ ...document, blocks });
  };

  const addBlock = (type: BlockType) =>
    onChange({ ...document, blocks: [...document.blocks, createBlock(type)] });

  const moveBlock = (index: number, offset: number) => {
    const blocks = [...document.blocks];
    const target = index + offset;
    [blocks[index], blocks[target]] = [blocks[target], blocks[index]];
    onChange({ ...document, blocks });
  };

  const duplicateBlock = (block: LessonContentBlock) => {
    const copy = structuredClone(block);
    copy.id = crypto.randomUUID();
    const index = document.blocks.findIndex((item) => item.id === block.id);
    const blocks = [...document.blocks];
    blocks.splice(index + 1, 0, copy);
    onChange({ ...document, blocks });
  };

  return (
    <div className="space-y-4">
      {document.blocks.map((block, index) => (
        <section key={block.id} className="overflow-hidden rounded-lg border bg-card">
          <div className="flex items-center justify-between gap-2 border-b bg-muted/30 px-3 py-2">
            <h3 className="text-sm font-medium">
              {index + 1}. {addableBlocks.find((item) => item.type === block.type)?.label}
            </h3>
            <div className="flex items-center">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Move block up"
                disabled={index === 0}
                onClick={() => moveBlock(index, -1)}
              >
                <ArrowUp className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Move block down"
                disabled={index === document.blocks.length - 1}
                onClick={() => moveBlock(index, 1)}
              >
                <ArrowDown className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Duplicate block"
                onClick={() => duplicateBlock(block)}
                disabled={document.blocks.length >= 500}
              >
                <Copy className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Delete block"
                onClick={() =>
                  onChange({
                    ...document,
                    blocks: document.blocks.filter((item) => item.id !== block.id),
                  })
                }
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <div className="p-4">
            <BlockFields block={block} onChange={(value) => setBlock(index, value)} />
          </div>
        </section>
      ))}

      <div className="rounded-lg border border-dashed p-4">
        <p className="mb-3 text-sm font-medium">Add learning content</p>
        <div className="flex flex-wrap gap-2">
          {addableBlocks.map((item) => (
            <Button
              key={item.type}
              type="button"
              variant="outline"
              size="sm"
              disabled={document.blocks.length >= 500}
              onClick={() => addBlock(item.type)}
            >
              <Plus className="mr-1 h-4 w-4" />
              {item.label}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
