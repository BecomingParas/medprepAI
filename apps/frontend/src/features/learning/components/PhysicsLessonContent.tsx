import { BookOpenCheck } from 'lucide-react';
import { curriculumSlug } from '../data/syllabus';

export type PhysicsLessonSection = {
  heading: string;
  body: string;
  equations?: string[];
};

export type PhysicsQuestionReference = {
  label: string;
  year?: number;
  paper?: string;
  question: string;
  solution: string[];
  note: string;
};

export type PhysicsChapterContent = {
  version: 1;
  curriculum: string;
  unit: string;
  title: string;
  objectives: string[];
  sections: PhysicsLessonSection[];
  references: PhysicsQuestionReference[];
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string');
}

function isPhysicsChapterContent(value: unknown): value is PhysicsChapterContent {
  return (
    isRecord(value) &&
    value.version === 1 &&
    typeof value.curriculum === 'string' &&
    typeof value.unit === 'string' &&
    typeof value.title === 'string' &&
    isStringArray(value.objectives) &&
    Array.isArray(value.sections) &&
    value.sections.every(
      (section) =>
        isRecord(section) &&
        typeof section.heading === 'string' &&
        typeof section.body === 'string' &&
        (section.equations === undefined || isStringArray(section.equations)),
    ) &&
    Array.isArray(value.references) &&
    value.references.every(
      (reference) =>
        isRecord(reference) &&
        typeof reference.label === 'string' &&
        (reference.year === undefined || typeof reference.year === 'number') &&
        (reference.paper === undefined || typeof reference.paper === 'string') &&
        typeof reference.question === 'string' &&
        isStringArray(reference.solution) &&
        typeof reference.note === 'string',
    )
  );
}

export function parsePhysicsChapterContent(
  overview: string,
): PhysicsChapterContent | null {
  if (!overview.trimStart().startsWith('{')) return null;

  let value: unknown;
  try {
    value = JSON.parse(overview);
  } catch (error) {
    console.error('Physics chapter overview contains invalid JSON.', error);
    return null;
  }

  if (!isPhysicsChapterContent(value)) {
    console.error('Physics chapter overview has an unsupported content shape.');
    return null;
  }

  return value;
}

export function PhysicsLessonContent({
  content,
}: {
  content: PhysicsChapterContent;
}) {
  return (
    <article className="overflow-hidden rounded-xl border bg-card shadow-card">
      <div className="border-b bg-gradient-to-r from-phy/10 via-background to-accent/5 p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          {content.curriculum} · {content.unit}
        </p>
        <h2 className="mt-2 text-xl font-bold">{content.title}</h2>
        <div className="mt-5">
          <h3 className="flex items-center gap-2 text-sm font-semibold">
            <BookOpenCheck aria-hidden="true" className="size-4 text-phy" />
            Learning objectives
          </h3>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">
            {content.objectives.map((objective) => (
              <li
                key={objective}
                className="rounded-lg border bg-background/70 p-3 text-sm leading-5 text-muted-foreground"
              >
                {objective}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="grid gap-4 p-5 sm:p-6">
        {content.sections.map((section) => (
          <section
            key={section.heading}
            id={`lesson-section-${curriculumSlug(section.heading)}`}
            className="rounded-lg border bg-background/60 p-4"
          >
            <h3 className="font-semibold">{section.heading}</h3>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {section.body}
            </p>
            {section.equations?.length ? (
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {section.equations.map((equation) => (
                  <li
                    key={equation}
                    className="rounded-md bg-phy/5 px-3 py-2 font-mono text-sm font-semibold text-phy"
                  >
                    {equation}
                  </li>
                ))}
              </ul>
            ) : null}
          </section>
        ))}
      </div>
    </article>
  );
}

export function PhysicsQuestionReferences({
  references,
}: {
  references: PhysicsQuestionReference[];
}) {
  if (!references.length) return null;

  return (
    <section className="space-y-4" aria-label="Question source references">
      {references.map((reference) => (
        <article
          key={`${reference.label}-${reference.paper ?? reference.question}`}
          className="rounded-xl border bg-card p-5 shadow-card"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {reference.label}
            {reference.year ? ` · ${reference.year} BS` : ''}
            {reference.paper ? ` · ${reference.paper}` : ''}
          </p>
          <h3 className="mt-3 font-semibold">{reference.question}</h3>
          {reference.solution.length ? (
            <ol className="mt-4 list-decimal space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
              {reference.solution.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          ) : null}
          <p className="mt-4 rounded-md bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
            {reference.note}
          </p>
        </article>
      ))}
    </section>
  );
}
