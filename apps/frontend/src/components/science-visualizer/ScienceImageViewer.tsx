'use client';

import Image from 'next/image';
import { RotateCcw, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';

export type ScienceImageAnnotation = {
  id: string;
  label: string;
  description: string;
  x: number;
  y: number;
};

type ScienceImageViewerProps = {
  title: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  annotations: ScienceImageAnnotation[];
};

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.5;
const ZOOM_STEP = 0.25;

export function ScienceImageViewer({
  title,
  description,
  imageSrc,
  imageAlt,
  annotations,
}: ScienceImageViewerProps) {
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [selectedId, setSelectedId] = useState(annotations[0]?.id ?? '');
  const selectedAnnotation =
    annotations.find((annotation) => annotation.id === selectedId) ??
    annotations[0];

  return (
    <figure className="space-y-4">
      <figcaption>
        <h3 className="font-semibold">{title}</h3>
        <p className="mt-1 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </figcaption>

      <div className="overflow-hidden rounded-xl border bg-muted/20">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-3 py-2">
          <p className="text-xs text-muted-foreground">Schematic · not to scale</p>
          <div
            className="flex items-center gap-1"
            role="group"
            aria-label="Image zoom controls"
          >
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Zoom out"
              disabled={zoom <= MIN_ZOOM}
              onClick={() =>
                setZoom((current) => Math.max(MIN_ZOOM, current - ZOOM_STEP))
              }
            >
              <ZoomOut aria-hidden="true" className="size-4" />
            </Button>
            <output
              className="min-w-12 text-center text-xs tabular-nums"
              aria-live="polite"
              aria-label="Current zoom"
            >
              {Math.round(zoom * 100)}%
            </output>
            <Button
              type="button"
              variant="outline"
              size="icon"
              aria-label="Zoom in"
              disabled={zoom >= MAX_ZOOM}
              onClick={() =>
                setZoom((current) => Math.min(MAX_ZOOM, current + ZOOM_STEP))
              }
            >
              <ZoomIn aria-hidden="true" className="size-4" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Reset zoom"
              disabled={zoom === MIN_ZOOM}
              onClick={() => setZoom(MIN_ZOOM)}
            >
              <RotateCcw aria-hidden="true" className="size-4" />
            </Button>
          </div>
        </div>

        <div className="overflow-hidden">
          <div
            className="relative aspect-[3/2] w-full transition-transform duration-200 ease-out"
            style={{ transform: `scale(${zoom})` }}
          >
            <Image
              src={imageSrc}
              alt={imageAlt}
              fill
              unoptimized
              sizes="(max-width: 768px) 100vw, 800px"
              className="object-contain"
            />
            {annotations.map((annotation, index) => (
              <button
                key={annotation.id}
                type="button"
                aria-label={`Show annotation: ${annotation.label}`}
                aria-pressed={selectedAnnotation?.id === annotation.id}
                className={`absolute grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-xs font-bold shadow-md transition-colors ${
                  selectedAnnotation?.id === annotation.id
                    ? 'border-primary bg-primary text-primary-foreground'
                    : 'border-background bg-card text-foreground hover:bg-accent'
                }`}
                style={{ left: `${annotation.x}%`, top: `${annotation.y}%` }}
                onClick={() => setSelectedId(annotation.id)}
              >
                {index + 1}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-2 sm:grid-cols-2">
        {annotations.map((annotation, index) => (
          <button
            key={annotation.id}
            type="button"
            aria-pressed={selectedAnnotation?.id === annotation.id}
            className={`rounded-lg border p-3 text-left transition-colors ${
              selectedAnnotation?.id === annotation.id
                ? 'border-primary/50 bg-primary/5'
                : 'bg-card hover:bg-muted/40'
            }`}
            onClick={() => setSelectedId(annotation.id)}
          >
            <span className="flex items-center gap-2 text-sm font-semibold">
              <span className="grid size-5 place-items-center rounded-full bg-muted text-[11px]">
                {index + 1}
              </span>
              {annotation.label}
            </span>
            <span className="mt-2 block text-xs leading-5 text-muted-foreground">
              {annotation.description}
            </span>
          </button>
        ))}
      </div>
      {selectedAnnotation && (
        <p className="sr-only" aria-live="polite">
          Selected: {selectedAnnotation.label}. {selectedAnnotation.description}
        </p>
      )}
    </figure>
  );
}
