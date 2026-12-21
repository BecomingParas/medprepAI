'use client';

import Image from 'next/image';
import { FormEvent, useRef, useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Bookmark, CheckCircle2, Send, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  askTutor,
  type TutorMessage,
} from '@/lib/tutor.functions';
import {
  setMecLearningSectionState,
  submitPracticeAnswer,
  type MecLearningModule,
  type MecLearningResource,
  type Question,
} from '@/lib/learning';

export default function MecLearningModuleContent({
  module,
  unitNodeCode,
}: {
  module: MecLearningModule;
  unitNodeCode: string;
}) {
  const queryClient = useQueryClient();
  const refreshModule = () =>
    queryClient.invalidateQueries({
      queryKey: ['mec-learning-module', unitNodeCode, false],
    });

  return (
    <section className="mt-8 space-y-8" aria-labelledby="evolution-module-title">
      {module.status === 'IN_REVIEW' ? (
        <div
          role="status"
          className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-100"
        >
          <strong>Editorial review pending.</strong> These AI-authored study
          notes and original practice questions are not official MEC questions
          and have not received independent subject-matter sign-off. Check the
          cited sources and ask a teacher about disputed details.
        </div>
      ) : null}

      <header className="rounded-2xl border bg-card p-6 sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline">MEC Group I</Badge>
          <Badge variant="outline">7 sections</Badge>
          <Badge variant="outline">60 original practice questions</Badge>
        </div>
        <h2 id="evolution-module-title" className="mt-4 text-2xl font-bold">
          {module.title} study module
        </h2>
        <p className="mt-3 whitespace-pre-line text-sm leading-7 text-muted-foreground">
          {module.introduction}
        </p>
        {module.reviewNotes ? (
          <p className="mt-4 rounded-lg bg-muted/50 p-3 text-xs leading-5 text-muted-foreground">
            {module.reviewNotes}
          </p>
        ) : null}
      </header>

      <nav
        aria-label="Evolutionary Biology sections"
        className="rounded-xl border bg-card p-5"
      >
        <h3 className="font-semibold">Jump to a section</h3>
        <ol className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {module.sections.map((section, index) => (
            <li key={section.id}>
              <a
                href={`#${section.slug}`}
                className="text-sm text-primary underline-offset-4 hover:underline"
              >
                {index + 1}. {section.title}
              </a>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-5">
        {module.sections.map((section, index) => (
          <article
            id={section.slug}
            key={section.id}
            className="scroll-mt-24 rounded-2xl border bg-card p-5 sm:p-7"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  Section {index + 1}
                </p>
                <h3 className="mt-2 text-xl font-bold">{section.title}</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={section.state?.isBookmarked ? 'default' : 'outline'}
                  onClick={() =>
                    void saveSectionState(section.id, {
                      isBookmarked: !section.state?.isBookmarked,
                    }, refreshModule)
                  }
                  aria-pressed={section.state?.isBookmarked ?? false}
                >
                  <Bookmark aria-hidden="true" className="mr-2 size-4" />
                  {section.state?.isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={section.state?.isCompleted ? 'secondary' : 'outline'}
                  onClick={() =>
                    void saveSectionState(section.id, {
                      isCompleted: !section.state?.isCompleted,
                    }, refreshModule)
                  }
                  aria-pressed={section.state?.isCompleted ?? false}
                >
                  <CheckCircle2 aria-hidden="true" className="mr-2 size-4" />
                  {section.state?.isCompleted ? 'Completed' : 'Mark complete'}
                </Button>
              </div>
            </div>

            <div className="mt-6 rounded-xl bg-primary/5 p-4">
              <h4 className="text-sm font-bold">Brief definition</h4>
              <p className="mt-2 text-sm leading-6">{section.definition}</p>
            </div>

            <ContentText title="Study notes" content={section.studyNotes} />
            <ContentList title="Exam-focused points" content={section.examFocus} />
            <ContentList
              title="Common misconceptions"
              content={section.commonMisconceptions}
            />

            {section.objectives.length ? (
              <section className="mt-6" aria-label={`${section.title} objectives`}>
                <h4 className="font-semibold">Measurable learning objectives</h4>
                <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6">
                  {section.objectives.map((objective) => (
                    <li key={objective.id}>
                      <ObjectiveStatement
                        statement={objective.statement}
                        questions={objective.questions}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}

            {section.resources.length ? (
              <ResourceList resources={section.resources} />
            ) : null}

            {section.comparisonTables.map((table) => (
              <div key={table.id} className="mt-6 overflow-x-auto">
                <h4 className="mb-3 font-semibold">{table.title}</h4>
                <table className="w-full min-w-[36rem] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b bg-muted/40">
                      <th scope="col" className="p-3">Criterion</th>
                      <th scope="col" className="p-3">{table.leftHeading}</th>
                      <th scope="col" className="p-3">{table.rightHeading}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row) => (
                      <tr key={row.id} className="border-b align-top">
                        <th scope="row" className="p-3 font-medium">{row.criterion}</th>
                        <td className="p-3 leading-6">{row.leftValue}</td>
                        <td className="p-3 leading-6">{row.rightValue}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}

            {section.flashcards.length ? (
              <section className="mt-6" aria-label={`${section.title} flashcards`}>
                <h4 className="font-semibold">Quick-recall flashcards</h4>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {section.flashcards.map((card) => (
                    <details key={card.id} className="rounded-lg border p-3">
                      <summary className="cursor-pointer text-sm font-medium">
                        {card.front}
                      </summary>
                      <p className="mt-3 text-sm leading-6 text-muted-foreground">
                        {card.back}
                      </p>
                    </details>
                  ))}
                </div>
              </section>
            ) : null}

            <PersonalNote
              sectionId={section.id}
              initialNote={section.state?.note ?? ''}
              onSave={refreshModule}
            />

            <section className="mt-7 border-t pt-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="font-semibold">Practice questions</h4>
                <Badge variant="outline">
                  {section.objectives.reduce(
                    (total, objective) => total + objective.questions.length,
                    0,
                  )}{' '}
                  original
                </Badge>
              </div>
              <p className="mt-1 text-xs leading-5 text-muted-foreground">
                Original AI-generated practice, not verified historical exam
                questions. Editorial review is pending.
              </p>
              <ol className="mt-4 space-y-3">
                {uniqueQuestions(section.objectives.flatMap((item) => item.questions)).map(
                  (question, questionIndex) => (
                    <li
                      id={`practice-question-${question.id}`}
                      key={question.id}
                      className="scroll-mt-24"
                    >
                      <PracticeQuestion
                        question={question}
                        index={questionIndex + 1}
                      />
                    </li>
                  ),
                )}
              </ol>
            </section>
          </article>
        ))}
      </div>

      <EvolutionTutor module={module} unitNodeCode={unitNodeCode} />
    </section>
  );
}

function ObjectiveStatement({
  statement,
  questions,
}: {
  statement: string;
  questions: Question[];
}) {
  const yearPattern = /(\b(?:19|20)\d{2}\b)/g;
  const statementParts = statement.split(yearPattern);

  return (
    <p className="font-semibold">
      {statementParts.map((part, index) => {
        if (!/^(?:19|20)\d{2}$/.test(part)) {
          return part;
        }

        const question = questions.find(
          (item) => item.source_year === Number(part),
        );
        if (!question) {
          return part;
        }

        return (
          <a
            key={`${part}-${index}`}
            href={`#practice-question-${question.id}`}
            className="text-primary underline underline-offset-4"
            aria-label={`Jump to the ${part} question`}
          >
            {part}
          </a>
        );
      })}
    </p>
  );
}

function ContentText({ title, content }: { title: string; content: string }) {
  return (
    <section className="mt-6">
      <h4 className="font-semibold">{title}</h4>
      <p className="mt-2 whitespace-pre-line text-sm leading-7 text-muted-foreground">
        {content}
      </p>
    </section>
  );
}

function ContentList({ title, content }: { title: string; content: string }) {
  const items = content.split('\n').filter(Boolean);
  return (
    <section className="mt-6">
      <h4 className="font-semibold">{title}</h4>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sm leading-6 text-muted-foreground">
        {items.map((item) => <li key={item}>{item}</li>)}
      </ul>
    </section>
  );
}

function ResourceList({ resources }: { resources: MecLearningResource[] }) {
  return (
    <section className="mt-6 space-y-4">
      <h4 className="font-semibold">Figures and references</h4>
      {resources.map((resource) => (
        <div key={resource.id} className="rounded-xl border p-4">
          {resource.type === 'FIGURE' && resource.url ? (
            <figure>
              <Image
                src={resource.url}
                alt={resource.altText ?? resource.title}
                width={900}
                height={330}
                className="h-auto w-full rounded-lg"
              />
              <figcaption className="mt-2 text-sm leading-6 text-muted-foreground">
                <strong className="text-foreground">{resource.title}.</strong>{' '}
                {resource.caption}
                {resource.attribution ? ` ${resource.attribution}` : ''}
              </figcaption>
            </figure>
          ) : (
            <div>
              <div className="flex flex-wrap items-center gap-2">
                {resource.url ? (
                  <a
                    href={resource.url}
                    target="_blank"
                    rel="noreferrer"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {resource.title}
                  </a>
                ) : (
                  <span className="font-semibold">{resource.title}</span>
                )}
                <Badge variant="outline">
                  {resource.isVerified ? 'Source checked' : 'Source URL unavailable'}
                </Badge>
              </div>
              {resource.citation ? (
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {resource.citation}
                </p>
              ) : null}
            </div>
          )}
        </div>
      ))}
    </section>
  );
}

function uniqueQuestions(questions: Question[]): Question[] {
  return [...new Map(questions.map((question) => [question.id, question])).values()];
}

function saveSectionState(
  sectionId: string,
  update: { isBookmarked?: boolean; isCompleted?: boolean; note?: string },
  onSaved: () => Promise<void>,
) {
  return setMecLearningSectionState({ sectionId, ...update }).then(async () => {
    await onSaved();
    toast.success('Your learning progress was saved.');
  }).catch((error: unknown) => {
    toast.error(
      error instanceof Error ? error.message : 'Could not save your learning progress.',
    );
  });
}

function PersonalNote({
  sectionId,
  initialNote,
  onSave,
}: {
  sectionId: string;
  initialNote: string;
  onSave: () => Promise<void>;
}) {
  const [note, setNote] = useState(initialNote);
  const [saving, setSaving] = useState(false);

  async function saveNote() {
    setSaving(true);
    try {
      await saveSectionState(sectionId, { note }, onSave);
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="mt-6">
      <label htmlFor={`personal-note-${sectionId}`} className="font-semibold">
        Personal notes
      </label>
      <Textarea
        id={`personal-note-${sectionId}`}
        value={note}
        onChange={(event) => setNote(event.target.value)}
        maxLength={20_000}
        rows={3}
        placeholder="Write a private note for this section…"
        className="mt-2"
      />
      <Button
        type="button"
        size="sm"
        variant="outline"
        className="mt-2"
        disabled={saving}
        onClick={() => void saveNote()}
      >
        {saving ? 'Saving…' : 'Save note'}
      </Button>
      {!initialNote ? (
        <p className="mt-2 text-xs text-muted-foreground">
          Sign in to save bookmarks, completion and personal notes.
        </p>
      ) : null}
    </section>
  );
}

function PracticeQuestion({
  question,
  index,
}: {
  question: Question;
  index: number;
}) {
  const [feedback, setFeedback] = useState<{
    is_correct: boolean;
    correct_index: number;
    explanation: string;
  } | null>(null);
  const startedAt = useRef(Date.now());
  const answerMutation = useMutation({
    mutationFn: (selectedIndex: number) =>
      submitPracticeAnswer(
        question.id,
        selectedIndex,
        Math.max(0, Math.min(Date.now() - startedAt.current, 3_600_000)),
      ),
    onSuccess: setFeedback,
    onError: (error: Error) => toast.error(error.message),
  });

  return (
    <fieldset className="rounded-xl border p-4" disabled={Boolean(feedback) || answerMutation.isPending}>
      <legend className="sr-only">Question {index}</legend>
      <p className="text-sm font-medium leading-6">{index}. {question.stem}</p>
      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isCorrect = feedback?.correct_index === optionIndex;
          const isWrongChoice =
            feedback?.is_correct === false && feedback.correct_index !== optionIndex;
          return (
            <Button
              key={option}
              type="button"
              variant={isCorrect ? 'default' : isWrongChoice ? 'destructive' : 'outline'}
              className="h-auto min-h-10 justify-start whitespace-normal text-left"
              onClick={() => answerMutation.mutate(optionIndex)}
              disabled={Boolean(feedback) || answerMutation.isPending}
            >
              <span className="mr-2 font-semibold">{String.fromCharCode(65 + optionIndex)}.</span>
              {option}
            </Button>
          );
        })}
      </div>
      {feedback ? (
        <p
          role="status"
          className="mt-3 text-sm leading-6 text-muted-foreground"
        >
          {feedback.is_correct ? 'Correct. ' : 'Review the correct option. '}
          {feedback.explanation}
        </p>
      ) : null}
    </fieldset>
  );
}

function EvolutionTutor({
  module,
  unitNodeCode,
}: {
  module: MecLearningModule;
  unitNodeCode: string;
}) {
  const [question, setQuestion] = useState('');
  const [messages, setMessages] = useState<TutorMessage[]>([]);
  const [busy, setBusy] = useState(false);

  const context = [
    `MEC unit node: ${unitNodeCode}`,
    `Module: ${module.title}`,
    module.introduction,
    ...module.sections.flatMap((section) => [
      `Section: ${section.title}`,
      `Definition: ${section.definition}`,
      section.studyNotes,
      `Exam focus: ${section.examFocus}`,
      ...section.resources
        .filter((resource) => resource.type === 'REFERENCE')
        .map((resource) => `Source: ${resource.citation ?? resource.title} ${resource.url ?? ''}`),
    ]),
  ].join('\n\n');

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = question.trim();
    if (!text || busy) return;
    setBusy(true);
    const conversation = [...messages, { role: 'user' as const, content: text }];
    setMessages(conversation);
    setQuestion('');
    try {
      const result = await askTutor({ data: { messages: conversation, context } });
      setMessages([...conversation, { role: 'assistant', content: result.reply }]);
    } catch (error) {
      setMessages(messages);
      setQuestion(text);
      toast.error(error instanceof Error ? error.message : 'The study assistant is unavailable.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="rounded-2xl border bg-card p-6" aria-labelledby="evolution-tutor-title">
      <div className="flex items-start gap-3">
        <Sparkles aria-hidden="true" className="mt-1 size-5 text-primary" />
        <div>
          <h2 id="evolution-tutor-title" className="font-semibold">
            Ask the Evolutionary Biology tutor
          </h2>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Answers use this database-backed lesson and its references. Tutor
            responses are AI-generated; verify important details against cited
            sources.
          </p>
        </div>
      </div>
      <div className="mt-4 space-y-3">
        {messages.filter((message) => message.role === 'assistant').map((message, index) => (
          <p key={`${index}-${message.content}`} role="status" className="rounded-lg bg-muted/50 p-3 text-sm leading-6">
            {message.content}
          </p>
        ))}
      </div>
      <form className="mt-4 flex gap-2" onSubmit={(event) => void submit(event)}>
        <Input
          aria-label="Ask the Evolutionary Biology tutor"
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          placeholder="Ask a question about this unit…"
          disabled={busy}
        />
        <Button type="submit" size="icon" aria-label="Send tutor question" disabled={busy || !question.trim()}>
          <Send aria-hidden="true" />
        </Button>
      </form>
    </section>
  );
}
