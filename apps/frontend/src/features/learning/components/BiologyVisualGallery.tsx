'use client';

import Image from 'next/image';
import type { MecLearningResource } from '@/lib/learning';

export function BiologyVisualGallery({
  title,
  resources,
}: {
  title: string;
  resources: MecLearningResource[];
}) {
  if (resources.length === 0) return null;

  return (
    <section className="mt-6 space-y-4" aria-label={`${title} figures`}>
      <div>
        <h3 className="font-semibold">Study figures</h3>
        <p className="mt-1 text-sm text-muted-foreground">
          Uploaded diagrams and reference images are awaiting editorial review.
          Select an image to open it at full size.
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {resources.map((resource) => (
          <figure key={resource.id} className="overflow-hidden rounded-xl border bg-card">
            {resource.url ? (
              <a
                href={resource.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`Open full-size image: ${resource.title}`}
                className="block bg-muted/20"
              >
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={resource.url}
                    alt={resource.altText ?? resource.title}
                    fill
                    unoptimized
                    sizes="(max-width: 640px) 100vw, (max-width: 1280px) 50vw, 33vw"
                    className="object-contain"
                  />
                </div>
              </a>
            ) : null}
            <figcaption className="space-y-2 p-4 text-sm">
              <h4 className="font-semibold">{resource.title}</h4>
              {resource.caption ? (
                <p className="leading-6 text-muted-foreground">
                  {resource.caption}
                </p>
              ) : null}
              {resource.attribution || resource.citation ? (
                <p className="text-xs leading-5 text-muted-foreground">
                  {resource.attribution}
                  {resource.attribution && resource.citation ? ' ' : ''}
                  {resource.citation}
                  {resource.license ? ` License: ${resource.license}.` : ''}
                </p>
              ) : null}
              {!resource.isVerified ? (
                <p className="text-xs text-muted-foreground">
                  Source details have not been independently verified.
                </p>
              ) : null}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
