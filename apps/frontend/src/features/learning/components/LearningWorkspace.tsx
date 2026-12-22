'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery, useSuspenseQueries } from '@tanstack/react-query';
import {
  ArrowRight,
  Atom,
  Box,
  BookOpen,
  FileCheck2,
  FlaskConical,
  Layers3,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LessonVisual } from '@/components/LessonVisual';
import { QuestionReview } from '@/components/QuestionReview';
import { BiologyVisualGallery } from './BiologyVisualGallery';
import {
  ScienceImageViewer,
  type ScienceImageAnnotation,
} from '@/components/science-visualizer/ScienceImageViewer';
import {
  learningOptions,
  mecLearningModuleOptions,
  mecLearningSyllabusOptions,
} from '@/lib/learning';
import {
  parsePhysicsChapterContent,
  PhysicsLessonContent,
  PhysicsQuestionReferences,
} from './PhysicsLessonContent';
import { PhysicsTopicVisual } from './PhysicsTopicVisual';
import { TopicTutor } from './TopicTutor';
import {
  curriculumSlug,
  getLearningSubjectPath,
  getLearningTopicPath,
  type LearningSubject,
  type LearningTopic,
} from '../data/syllabus';
import { SyllabusSidebar } from './SyllabusSidebar';

const plantCellAnnotations: ScienceImageAnnotation[] = [
  {
    id: 'cell-wall',
    label: 'Cell wall',
    description:
      'The cellulose-rich outer layer supports and protects the plant cell.',
    x: 12,
    y: 22,
  },
  {
    id: 'plasma-membrane',
    label: 'Plasma membrane',
    description:
      'This selectively permeable membrane regulates movement into and out of the cell.',
    x: 16,
    y: 29,
  },
  {
    id: 'nucleus',
    label: 'Nucleus',
    description:
      'The nucleus contains most of the cell’s DNA and helps regulate gene expression.',
    x: 30,
    y: 36,
  },
  {
    id: 'chloroplast',
    label: 'Chloroplast',
    description:
      'Chloroplasts capture light energy for photosynthesis in green plant tissues.',
    x: 28,
    y: 66,
  },
  {
    id: 'central-vacuole',
    label: 'Central vacuole',
    description:
      'The vacuole stores water and solutes and helps maintain turgor pressure.',
    x: 56,
    y: 52,
  },
  {
    id: 'mitochondrion',
    label: 'Mitochondrion',
    description:
      'Mitochondria release usable energy through cellular respiration.',
    x: 59,
    y: 27,
  },
];

function topicMatches(chapter: string, topic: LearningTopic): boolean {
  const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const normalizedChapter = normalize(chapter);
  return [topic.chapter, topic.name, ...(topic.questionChapterAliases ?? [])].some((alias) => {
    const normalizedAlias = normalize(alias);
    return normalizedChapter === normalizedAlias || normalizedChapter.includes(normalizedAlias);
  });
}

type LearningWorkspaceProps = {
  initialSubject?: LearningSubject;
  initialTopicId?: string;
  routeBased?: boolean;
};

export default function LearningWorkspace({
  initialSubject,
  initialTopicId,
  routeBased = false,
}: LearningWorkspaceProps) {
  const router = useRouter();
  const [{ data }, { data: syllabus }] = useSuspenseQueries({
    queries: [learningOptions(), mecLearningSyllabusOptions()],
  });
  const defaultTopic = syllabus
    .flatMap((item) => item.sections.flatMap((section) => section.topics))
    .find((item) => item.id === 'PHYSICS_MECHANICS_NEWTONS_LAWS');
  if (!defaultTopic) {
    throw new Error('MEC learning syllabus has no default Physics topic.');
  }
  const initialTopic = initialTopicId
    ? syllabus
        .flatMap((item) => item.sections.flatMap((section) => section.topics))
        .find((item) => item.id === initialTopicId)
    : undefined;
  const [subject, setSubject] = useState<LearningSubject>(
    initialSubject ?? initialTopic?.subject ?? defaultTopic.subject,
  );
  const [topic, setTopic] = useState<LearningTopic>(
    initialTopic ?? defaultTopic,
  );
  const isBiologyTopic =
    topic.subject === 'Zoology' || topic.subject === 'Botany';
  const unitNodeCode = `group-1/${topic.subjectSlug}/${topic.unitSlug}`;
  const topicModuleQuery = useQuery({
    ...mecLearningModuleOptions(unitNodeCode),
    enabled: isBiologyTopic,
  });
  const topicVisualResources =
    topicModuleQuery.data?.sections.find(
      (section) => section.slug === topic.id,
    )?.resources ?? [];
  const [simulationContext, setSimulationContext] = useState('');
  const [activeTab, setActiveTab] = useState('learn');
  const currentTopicQuestions = data.questions.filter(
    (question) =>
      (question.subject === topic.questionSubject ||
        topic.questionSubjectAliases?.includes(question.subject)) &&
      topicMatches(question.chapter, topic),
  );
  const chapterOverview = data.chapters.find(
    (chapter) =>
      (chapter.subject === topic.questionSubject ||
        topic.questionSubjectAliases?.includes(chapter.subject)) &&
      chapter.name === topic.chapter,
  )?.overview;
  const physicsContent =
    topic.questionSubject === 'Physics' && chapterOverview
      ? parsePhysicsChapterContent(chapterOverview)
      : null;
  const verifiedQuestions = currentTopicQuestions.filter(
    (question) => question.provenance === 'verified',
  );
  const practiceUrl = `/practice?chapter=${encodeURIComponent(topic.chapter)}`;
  const currentUnit = syllabus
    .find((item) => item.id === subject)
    ?.sections.find((section) => section.slug === topic.unitSlug);
  const topicIndex =
    currentUnit?.topics.findIndex((item) => item.id === topic.id) ?? -1;
  const previousTopic =
    topicIndex > 0 ? currentUnit?.topics[topicIndex - 1] : undefined;
  const nextTopic =
    topicIndex >= 0
      ? currentUnit?.topics[topicIndex + 1]
      : undefined;
  const tutorLessonContext = [
    'Curriculum: MEC Bachelor Level Common Entrance Examination, Group I, third revision dated 28 April 2026.',
    `Subject: ${subject}.`,
    `Unit: ${currentUnit?.name ?? 'Unit not mapped'}.`,
    `Topic: ${topic.name}.`,
    `Syllabus coverage: ${currentUnit?.coverage ?? topic.description}`,
    `Topic learning summary: ${topic.description}`,
    ...(physicsContent?.objectives.map((objective) => `Learning objective: ${objective}`) ?? []),
    ...(physicsContent?.sections.map(
      (section) =>
        `${section.heading}: ${section.body}${section.equations?.length ? ` Formulas: ${section.equations.join(', ')}.` : ''}`,
    ) ?? []),
    ...(verifiedQuestions.map((question) => `Verified practice question: ${question.stem}`)),
  ].join('\n');
  const isNewtonTopic = topic.id === 'PHYSICS_MECHANICS_NEWTONS_LAWS';
  const isSolidFrictionTopic = topic.id === 'PHYSICS_MECHANICS_SOLID_FRICTION';
  const isPlantCellTopic = topic.id === 'BIOLOGY_CELLS';
  const hasReviewedVisual = [
    'PHYSICS_MECHANICS_NEWTONS_LAWS',
    'CHEMISTRY_BONDING',
    'BIOLOGY_HEART_CIRCULATION',
  ].includes(topic.id);
  const hasTopicSpecificPhysicsVisual = [
    'PHYSICS_MECHANICS_FREE_FALL',
    'PHYSICS_MECHANICS_PROJECTILE',
    'PHYSICS_MECHANICS_SOLID_FRICTION',
  ].includes(topic.id);

  function changeSubject(nextSubject: LearningSubject) {
    const subjectEntry = syllabus.find(
      (item) => item.id === nextSubject,
    );
    const next = subjectEntry?.sections.flatMap((section) => section.topics)[0];
    if (!subjectEntry || !next) return;
    setSubject(nextSubject);
    setTopic(next);
    setSimulationContext('');
    setActiveTab('learn');
    if (routeBased) {
      router.push(getLearningSubjectPath(subjectEntry));
    }
  }

  function changeTopic(nextTopic: LearningTopic) {
    setSubject(nextTopic.subject);
    setTopic(nextTopic);
    setSimulationContext('');
    setActiveTab('learn');
    if (routeBased) {
      router.push(getLearningTopicPath(nextTopic));
    }
  }

  return (
    <main id="main-content" className="mx-auto w-full max-w-7xl px-5 py-8 md:px-8">
      <div className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
        <Link
          href={routeBased ? '/learn' : '/courses'}
          className="hover:text-foreground"
        >
          {routeBased ? 'MEC 2026 curriculum' : 'Courses'}
        </Link>
        <span aria-hidden="true">/</span>
        {routeBased ? (
          <Link
            href={`/learn/${topic.subjectSlug}`}
            className="hover:text-foreground"
          >
            {subject}
          </Link>
        ) : (
          <span>{subject}</span>
        )}
        <span aria-hidden="true">/</span>
        {routeBased ? (
          <>
            <Link
              href={`/learn/${topic.subjectSlug}/${topic.unitSlug}`}
              className="hover:text-foreground"
            >
              {currentUnit?.name ?? topic.unitSlug}
            </Link>
            <span aria-hidden="true">/</span>
          </>
        ) : null}
        <span aria-current="page">{topic.name}</span>
      </div>

      <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)] xl:grid-cols-[240px_minmax(0,1fr)_220px]">
        <SyllabusSidebar
          syllabus={syllabus}
          subject={subject}
          topic={topic}
          onSubjectChange={changeSubject}
          onTopicChange={changeTopic}
          routeBased={routeBased}
        />

        <section className="min-w-0">
          <header className="border-b pb-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">
              {subject} · {topic.name} · Study topic
            </p>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight">{topic.name}</h1>
            <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">
              {isNewtonTopic
                ? 'Learn how forces influence the motion of objects and how Newton’s three laws describe their behavior.'
                : topic.description}
            </p>
          </header>

          <Tabs
            value={activeTab}
            onValueChange={setActiveTab}
            className="mt-5"
          >
            <TabsList aria-label="Topic learning sections" className="h-auto max-w-full flex-wrap justify-start gap-1">
              <TabsTrigger value="learn" className="gap-2"><BookOpen />Learn</TabsTrigger>
              <TabsTrigger value="visualize" className="gap-2"><Atom />Visualize</TabsTrigger>
              <TabsTrigger value="ai-tutor" className="gap-2"><Sparkles />AI Tutor</TabsTrigger>
              <TabsTrigger value="past-questions" className="gap-2"><FileCheck2 />Past questions</TabsTrigger>
              <TabsTrigger value="practice" className="gap-2"><FlaskConical />Practice</TabsTrigger>
            </TabsList>

            <TabsContent value="learn" className="mt-6 space-y-6">
              {physicsContent && <PhysicsLessonContent content={physicsContent} />}

              {isNewtonTopic && (
                <article className="rounded-lg border bg-card p-5 shadow-card">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Understanding motion
                  </p>
                  <h2 className="mt-2 text-xl font-bold">Forces change motion</h2>
                  <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                    Newton’s laws describe inertia, the relationship between net force and
                    acceleration, and the equal-and-opposite forces in an interaction.
                  </p>
                  <div className="mt-5 flex flex-wrap items-center gap-4 rounded-md bg-phy/5 p-4">
                    <span className="font-display text-3xl font-bold text-phy">F = ma</span>
                    <div className="border-l pl-4">
                      <p className="text-sm font-semibold">Newton’s second law</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Net force = mass × acceleration
                      </p>
                    </div>
                  </div>
                  <div className="mt-4 grid gap-3 md:grid-cols-3">
                    {[
                      {
                        title: 'First law · inertia',
                        detail:
                          'With zero net force, an object stays at rest or continues at constant velocity.',
                      },
                      {
                        title: 'Second law · acceleration',
                        detail:
                          'A net force causes acceleration in its direction; for constant mass, F = ma.',
                      },
                      {
                        title: 'Third law · interaction',
                        detail:
                          'Forces come in equal and opposite pairs acting on two different objects.',
                      },
                    ].map((law) => (
                      <article key={law.title} className="rounded-md border bg-background/50 p-3">
                        <h3 className="text-xs font-semibold">{law.title}</h3>
                        <p className="mt-2 text-xs leading-5 text-muted-foreground">{law.detail}</p>
                      </article>
                    ))}
                  </div>
                </article>
              )}

              <section aria-labelledby="topic-notes-heading">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 id="topic-notes-heading" className="text-lg font-bold">
                      {topic.name} · questions & explanations
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Question-bank examples are labelled by their verification status.
                    </p>
                  </div>
                  {currentTopicQuestions.length > 0 && (
                    <Button asChild variant="outline" size="sm">
                      <Link href={practiceUrl}>Practice this topic <ArrowRight /></Link>
                    </Button>
                  )}
                </div>
                {currentTopicQuestions.length > 0 ? (
                  <div className="mt-4 space-y-4">
                    {currentTopicQuestions.slice(0, 5).map((question) => (
                      <QuestionReview key={question.id} q={question} />
                    ))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-lg border border-dashed p-5">
                    <p className="text-sm font-medium">Topic notes are being reviewed.</p>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">
                      {topic.description} We’ll add lesson material when it has been checked.
                    </p>
                  </div>
                )}
              </section>
            </TabsContent>

            <TabsContent
              value="visualize"
              forceMount={isSolidFrictionTopic ? true : undefined}
              className="mt-6"
            >
              <section className="rounded-lg border bg-card p-5 shadow-card">
                <div className="flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-md bg-accent/10 text-accent">
                    <Layers3 className="size-5" />
                  </span>
                  <div>
                    <h2 className="font-semibold">Visual playground</h2>
                    <p className="text-xs text-muted-foreground">
                      Interactive model · {topic.name}
                    </p>
                  </div>
                </div>
                {isPlantCellTopic ? (
                  <ScienceImageViewer
                    title="Plant cell: explore the main structures"
                    description="Choose a numbered marker or a structure below to read its function. Use the zoom controls to inspect the schematic."
                    imageSrc="/images/science/plant-cell-schematic.svg"
                    imageAlt="Original schematic of a plant cell with a cell wall, plasma membrane, nucleus, chloroplasts, central vacuole, and mitochondrion."
                    annotations={plantCellAnnotations}
                  />
                ) : hasTopicSpecificPhysicsVisual ? (
                  <div className="mt-5">
                    <PhysicsTopicVisual
                      topicId={topic.id}
                      onSimulationContextChange={
                        isSolidFrictionTopic ? setSimulationContext : undefined
                      }
                    />
                  </div>
                ) : hasReviewedVisual ? (
                  <div className="mt-5">
                    <LessonVisual subject={topic.questionSubject} />
                  </div>
                ) : isBiologyTopic && topicModuleQuery.isPending ? (
                  <p className="mt-5 text-sm text-muted-foreground" role="status">
                    Loading topic figures…
                  </p>
                ) : isBiologyTopic && topicVisualResources.length > 0 ? null : (
                  <div className="mt-5 grid min-h-48 place-items-center rounded-md border border-dashed bg-muted/20 p-6 text-center">
                    <div>
                      <Box className="mx-auto size-8 text-muted-foreground" />
                      <p className="mt-3 text-sm font-medium">No reviewed visual for this topic yet</p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        Visuals are added after they have been reviewed.
                      </p>
                    </div>
                  </div>
                )}
                {isBiologyTopic && topicModuleQuery.isError ? (
                  <p className="mt-5 text-sm text-destructive" role="alert">
                    Could not load topic figures: {topicModuleQuery.error.message}
                  </p>
                ) : null}
                {isBiologyTopic && topicVisualResources.length > 0 ? (
                  <BiologyVisualGallery
                    title={topic.name}
                    resources={topicVisualResources}
                  />
                ) : null}
                <p className="mt-4 text-xs leading-5 text-muted-foreground">
                  Some diagrams are schematic and not drawn to scale. Read
                  image labels alongside the topic notes.
                </p>
              </section>
            </TabsContent>

            <TabsContent value="ai-tutor" className="mt-6">
              <TopicTutor
                key={topic.id}
                subject={subject}
                topic={topic}
                lessonContext={tutorLessonContext}
                simulationContext={
                  isSolidFrictionTopic ? simulationContext : undefined
                }
              />
            </TabsContent>

            <TabsContent value="past-questions" className="mt-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold">Past questions & source notes</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Source status is shown for every past-paper reference; unverified
                  citations are not presented as authenticated exam questions.
                </p>
              </div>
              {physicsContent?.references.length || verifiedQuestions.length ? (
                <div className="space-y-4">
                  {physicsContent && (
                    <PhysicsQuestionReferences
                      references={physicsContent.references}
                    />
                  )}
                  {verifiedQuestions.map((question) => (
                    <QuestionReview key={question.id} q={question} />
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed p-6">
                  <p className="font-semibold">No verified past questions yet</p>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    We won’t present generated or unverified questions as official past-paper
                    questions. Try topic practice for available sample questions.
                  </p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="practice" className="mt-6">
              <section className="rounded-lg border bg-card p-5 shadow-card">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  Topic practice
                </p>
                <h2 className="mt-2 text-xl font-bold">Check your understanding</h2>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {currentTopicQuestions.length
                    ? `${currentTopicQuestions.length} ${currentTopicQuestions.length === 1 ? 'question is' : 'questions are'} available for ${topic.name}. Questions are labelled as samples unless their source is verified.`
                    : `There are no practice questions for ${topic.name} yet.`}
                </p>
                {currentTopicQuestions.length ? (
                  <Button asChild className="mt-5">
                    <Link href={practiceUrl}>
                      Start practice <ArrowRight />
                    </Link>
                  </Button>
                ) : (
                  <Button className="mt-5" disabled>
                    No questions available
                  </Button>
                )}
              </section>
            </TabsContent>
          </Tabs>
        </section>

        <aside className="hidden space-y-4 xl:block" aria-label="Topic tools">
          <section className="rounded-lg border bg-card p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Study tools
            </h2>
            <div className="mt-3 grid gap-1">
              {[
                ['learn', 'Learn'],
                ['visualize', 'Visualize'],
                ['ai-tutor', 'AI Tutor'],
                ['practice', 'Practice'],
                ['past-questions', 'Past questions'],
              ].map(([value, label]) => (
                <Button
                  key={value}
                  type="button"
                  variant={activeTab === value ? 'secondary' : 'ghost'}
                  className="justify-start"
                  onClick={() => setActiveTab(value)}
                >
                  {label}
                </Button>
              ))}
            </div>
          </section>

          <section className="rounded-lg border bg-card p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              On this lesson
            </h2>
            <ul className="mt-3 space-y-2">
              {physicsContent?.sections.map((section) => (
                <li key={section.heading}>
                  <a
                    href={`#lesson-section-${curriculumSlug(section.heading)}`}
                    className="text-xs leading-5 text-muted-foreground hover:text-foreground"
                  >
                    {section.heading}
                  </a>
                </li>
              )) ?? (
                <li>
                  <a
                    href="#topic-notes-heading"
                    className="text-xs leading-5 text-muted-foreground hover:text-foreground"
                  >
                    {topic.name} notes and questions
                  </a>
                </li>
              )}
            </ul>
          </section>

          <section className="rounded-lg border bg-card p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Quick formulas
            </h2>
            {physicsContent?.sections.some(
              (section) => section.equations?.length,
            ) ? (
              <ul className="mt-3 space-y-2">
                {physicsContent.sections
                  .flatMap((section) => section.equations ?? [])
                  .map((equation) => (
                    <li
                      key={equation}
                      className="rounded-md bg-muted/60 px-2 py-2 font-mono text-xs"
                    >
                      {equation}
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="mt-2 text-xs leading-5 text-muted-foreground">
                No reviewed formula reference is available for this topic yet.
              </p>
            )}
          </section>

          <section className="rounded-lg border bg-card p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              MEC question weight
            </h2>
            <p className="mt-2 text-lg font-bold">
              {currentUnit?.questions ?? '—'} questions
            </p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">
              {currentUnit?.name ?? 'Unit weightage is not available.'} ·{' '}
              {subject} ({syllabus.find((item) => item.id === subject)?.questions}{' '}
              questions)
            </p>
          </section>

          <section className="rounded-lg border bg-card p-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Topic sequence
            </h2>
            <div className="mt-3 grid gap-2">
              <Button
                type="button"
                variant="outline"
                className="justify-start whitespace-normal text-left"
                disabled={!previousTopic}
                onClick={() => previousTopic && changeTopic(previousTopic)}
              >
                {previousTopic ? `Previous: ${previousTopic.name}` : 'First available topic'}
              </Button>
              <Button
                type="button"
                variant="outline"
                className="justify-start whitespace-normal text-left"
                disabled={!nextTopic}
                onClick={() => nextTopic && changeTopic(nextTopic)}
              >
                {nextTopic ? `Next: ${nextTopic.name}` : 'Last available topic'}
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </main>
  );
}
