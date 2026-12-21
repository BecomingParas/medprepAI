'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  mecLearningModuleOptions,
  saveMecLearningSection,
  setMecLearningModuleStatus,
  type MecLearningModule,
} from '@/lib/learning';

const unitNodeCode = 'group-1/zoology/evolutionary-biology';
const statuses: MecLearningModule['status'][] = [
  'DRAFT',
  'IN_REVIEW',
  'PUBLISHED',
];

type SectionDraft = {
  title: string;
  definition: string;
  studyNotes: string;
  examFocus: string;
  commonMisconceptions: string;
};

export default function AdminMecLearning() {
  const queryClient = useQueryClient();
  const moduleQuery = useQuery(mecLearningModuleOptions(unitNodeCode, true));
  const [drafts, setDrafts] = useState<Record<string, SectionDraft>>({});

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['mec-learning-module', unitNodeCode, true],
      }),
      queryClient.invalidateQueries({
        queryKey: ['mec-learning-module', unitNodeCode, false],
      }),
    ]);
  };

  const saveSectionMutation = useMutation({
    mutationFn: saveMecLearningSection,
    onSuccess: async () => {
      toast.success('MEC lesson section saved.');
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });
  const statusMutation = useMutation({
    mutationFn: (status: MecLearningModule['status']) =>
      setMecLearningModuleStatus(unitNodeCode, status),
    onSuccess: async () => {
      toast.success('MEC module status updated.');
      await refresh();
    },
    onError: (error: Error) => toast.error(error.message),
  });

  function draftFor(
    section: MecLearningModule['sections'][number],
  ): SectionDraft {
    return drafts[section.id] ?? {
      title: section.title,
      definition: section.definition,
      studyNotes: section.studyNotes,
      examFocus: section.examFocus,
      commonMisconceptions: section.commonMisconceptions,
    };
  }

  function updateDraft(
    sectionId: string,
    field: keyof SectionDraft,
    value: string,
  ) {
    setDrafts((current) => {
      const section = moduleQuery.data?.sections.find(
        (item) => item.id === sectionId,
      );
      if (!section) return current;
      return {
        ...current,
        [sectionId]: {
          ...draftFor(section),
          [field]: value,
        },
      };
    });
  }

  if (moduleQuery.isPending) {
    return <main className="container mx-auto max-w-5xl px-5 py-12">Loading MEC learning content…</main>;
  }
  if (moduleQuery.isError) {
    return (
      <main className="container mx-auto max-w-5xl px-5 py-12">
        <p role="alert" className="text-destructive">
          Could not load MEC learning content: {moduleQuery.error.message}
        </p>
      </main>
    );
  }
  const module = moduleQuery.data;
  if (!module) {
    return (
      <main className="container mx-auto max-w-5xl px-5 py-12">
        <p role="alert">Evolutionary Biology content has not been seeded.</p>
      </main>
    );
  }

  return (
    <main className="container mx-auto max-w-5xl px-5 py-10">
      <header className="rounded-2xl border bg-card p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-primary">
          MEC Group I · Zoology
        </p>
        <h1 className="mt-2 text-3xl font-bold">{module.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <Badge variant="outline">Current status: {module.status}</Badge>
          <span className="text-sm text-muted-foreground">
            {module.sections.length} sections · original questions remain in review
          </span>
        </div>
        {module.reviewNotes ? (
          <p className="mt-4 text-sm leading-6 text-muted-foreground">
            {module.reviewNotes}
          </p>
        ) : null}
        <div className="mt-5 flex flex-wrap gap-2">
          {statuses.map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={module.status === status ? 'default' : 'outline'}
              disabled={statusMutation.isPending || module.status === status}
              onClick={() => statusMutation.mutate(status)}
            >
              Set {status.toLowerCase().replace('_', ' ')}
            </Button>
          ))}
        </div>
      </header>

      <section className="mt-8 space-y-5" aria-label="Edit lesson sections">
        {module.sections.map((section, index) => {
          const draft = draftFor(section);
          return (
            <article key={section.id} className="rounded-xl border bg-card p-5">
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-widest text-primary">
                  Section {index + 1}
                </p>
                <h2 className="mt-1 text-xl font-semibold">{section.title}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {section.objectives.length} objectives ·{' '}
                  {section.objectives.reduce(
                    (total, objective) => total + objective.questions.length,
                    0,
                  )}{' '}
                  questions · {section.resources.length} figures/references
                </p>
              </div>

              <div className="grid gap-4">
                <Field
                  id={`${section.id}-title`}
                  label="Section title"
                  value={draft.title}
                  onChange={(value) => updateDraft(section.id, 'title', value)}
                />
                <TextField
                  id={`${section.id}-definition`}
                  label="Brief definition"
                  value={draft.definition}
                  onChange={(value) => updateDraft(section.id, 'definition', value)}
                  rows={3}
                />
                <TextField
                  id={`${section.id}-notes`}
                  label="Study notes"
                  value={draft.studyNotes}
                  onChange={(value) => updateDraft(section.id, 'studyNotes', value)}
                  rows={8}
                />
                <TextField
                  id={`${section.id}-exam`}
                  label="Exam-focused points (one per line)"
                  value={draft.examFocus}
                  onChange={(value) => updateDraft(section.id, 'examFocus', value)}
                  rows={4}
                />
                <TextField
                  id={`${section.id}-misconceptions`}
                  label="Common misconceptions (one per line)"
                  value={draft.commonMisconceptions}
                  onChange={(value) =>
                    updateDraft(section.id, 'commonMisconceptions', value)
                  }
                  rows={4}
                />
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs text-muted-foreground">
                  Objectives, references, original diagrams and questions are
                  seeded as separate records; question provenance and approval
                  are managed on the Questions page.
                </p>
                <Button
                  type="button"
                  disabled={saveSectionMutation.isPending}
                  onClick={() =>
                    saveSectionMutation.mutate({ id: section.id, ...draft })
                  }
                >
                  {saveSectionMutation.isPending ? 'Saving…' : 'Save section'}
                </Button>
              </div>
            </article>
          );
        })}
      </section>
    </main>
  );
}

function Field({
  id,
  label,
  value,
  onChange,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-1"
      />
    </div>
  );
}

function TextField({
  id,
  label,
  value,
  onChange,
  rows,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows: number;
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <Textarea
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        className="mt-1"
      />
    </div>
  );
}
