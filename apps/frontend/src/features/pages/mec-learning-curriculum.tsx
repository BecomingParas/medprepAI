import Link from 'next/link';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import type {
  LearningSection,
  LearningSyllabusSubject,
} from '@/features/learning/data/syllabus';
import {
  getLearningSubjectPath,
  getLearningTopicPath,
  getLearningUnitPath,
} from '@/features/learning/data/syllabus';
import MecLearningModuleContent from '@/features/learning/components/MecLearningModuleContent';
import type { MecLearningModule } from '@/lib/learning';

export function MecSubjectLearningPage({
  subject,
}: {
  subject: LearningSyllabusSubject;
}) {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8">
        <Link
          href="/learn"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft aria-hidden="true" className="size-4" />
          Learning portal
        </Link>

        <header className="mt-6 rounded-2xl border bg-card p-6 sm:p-9">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            MEC 2026 · Group I
          </p>
          <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
            {subject.name}
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-muted-foreground">
            Browse the official MEC subject units and their question
            distribution. Unit coverage is syllabus information; lesson pages
            are shown separately when learning material is available.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <span className="rounded-full border bg-muted/40 px-3 py-1.5 text-sm font-semibold">
              {subject.sections.length} units
            </span>
            <span className="rounded-full border bg-muted/40 px-3 py-1.5 text-sm font-semibold">
              {subject.questions} questions
            </span>
          </div>
        </header>

        <section aria-labelledby="mec-units-heading" className="mt-10">
          <div className="mb-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              Official MEC scope
            </p>
            <h2 id="mec-units-heading" className="mt-2 text-2xl font-bold">
              Syllabus units
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              The question counts below follow the MEC Group I blueprint.
              Expanding a unit shows only lesson topics currently available.
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {subject.sections.map((unit) => (
              <UnitCard key={unit.id} subject={subject} unit={unit} />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export function MecUnitLearningPage({
  subject,
  unit,
  module,
  unitNodeCode,
}: {
  subject: LearningSyllabusSubject;
  unit: LearningSection;
  module?: MecLearningModule | null;
  unitNodeCode?: string;
}) {
  return (
    <main className="min-h-screen bg-background">
      <div className="container mx-auto max-w-7xl px-4 py-8 md:px-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link href="/learn" className="hover:text-foreground">
            Learning portal
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            href={getLearningSubjectPath(subject)}
            className="hover:text-foreground"
          >
            {subject.name}
          </Link>
          <span aria-hidden="true">/</span>
          <span aria-current="page" className="text-foreground">
            {unit.name}
          </span>
        </nav>

        <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="min-w-0">
            <header className="rounded-2xl border bg-card p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                MEC 2026 · {subject.name}
              </p>
              <h1 className="mt-3 font-display text-3xl font-extrabold">
                {unit.name}
              </h1>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {unit.coverage}
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <span className="rounded-full border bg-muted/40 px-3 py-1.5 text-sm font-semibold">
                  {unit.questions ?? '—'} questions
                </span>
                <span className="rounded-full border bg-muted/40 px-3 py-1.5 text-sm font-semibold">
                  {subject.questions} questions in {subject.name}
                </span>
              </div>
            </header>

            {module && unitNodeCode ? (
              <MecLearningModuleContent
                module={module}
                unitNodeCode={unitNodeCode}
              />
            ) : (
            <section aria-labelledby="available-topics-heading" className="mt-8">
              <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                Learning materials
              </p>
              <h2
                id="available-topics-heading"
                className="mt-2 text-2xl font-bold"
              >
                {unit.topics.length > 0
                  ? 'Available lesson topics'
                  : 'Lesson materials are being prepared'}
              </h2>
              <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                {unit.topics.length > 0
                  ? 'These existing study pages are linked to this syllabus unit. The list is not a claim that every detailed syllabus point has a complete lesson.'
                  : 'The MEC coverage above is available now. Individual explanations, diagrams and worked examples will appear here after they have been authored and checked.'}
              </p>

              {unit.topics.length > 0 ? (
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  {unit.topics.map((topic) => (
                    <Link
                      key={topic.id}
                      href={getLearningTopicPath(topic)}
                      className="group rounded-xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/20"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold group-hover:text-primary">
                            {topic.name}
                          </h3>
                          <p className="mt-2 text-sm leading-6 text-muted-foreground">
                            {topic.description}
                          </p>
                        </div>
                        <BookOpen
                          aria-hidden="true"
                          className="size-5 shrink-0 text-primary"
                        />
                      </div>
                      <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                        Open lesson
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 transition-transform group-hover:translate-x-0.5"
                        />
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <div className="mt-5 flex items-start gap-3 rounded-xl border border-dashed bg-card p-5">
                  <CheckCircle2
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-muted-foreground"
                  />
                  <p className="text-sm leading-6 text-muted-foreground">
                    This unit is included in the MEC curriculum navigation.
                    Lesson content has not been published for it yet; no
                    generated filler is presented as verified study material.
                  </p>
                </div>
              )}
            </section>
            )}
          </div>

          <aside className="h-fit rounded-xl border bg-card p-5">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
              Exam context
            </p>
            <h2 className="mt-2 font-semibold">{subject.name}</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {unit.questions ?? '—'} questions in this unit
            </p>
            <Link
              href="/syllabus"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:underline"
            >
              Full MEC syllabus
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}

function UnitCard({
  subject,
  unit,
}: {
  subject: LearningSyllabusSubject;
  unit: LearningSection;
}) {
  return (
    <article className="rounded-xl border bg-card p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold">{unit.name}</h3>
          <p className="mt-1 text-xs font-medium text-muted-foreground">
            {unit.questions ?? '—'} MEC questions
          </p>
        </div>
        <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary">
          {unit.topics.length > 0
            ? `${unit.topics.length} lesson${unit.topics.length === 1 ? '' : 's'}`
            : 'Syllabus mapped'}
        </span>
      </div>
      <p className="mt-4 line-clamp-4 text-sm leading-6 text-muted-foreground">
        {unit.coverage}
      </p>
      <Link
        href={getLearningUnitPath(subject, unit)}
        className="mt-5 inline-flex min-h-10 items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold hover:bg-muted"
      >
        Explore unit
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </article>
  );
}
