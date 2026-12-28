'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowLeft,
  ArrowUpRight,
  Eye,
  Loader2,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import {
  lessonContentDocumentSchema,
  type LessonContentDocument,
} from '@sass-project/shared';
import { Badge } from '@/components/ui/badge';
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
import { LessonBlockEditor } from '@/components/lesson-block-editor';
import { LessonContentRenderer } from '@/components/lesson-content-renderer';
import {
  adminCourseDetailOptions,
  adminCourseQuestionsOptions,
  adminLessonDetailOptions,
  createLessonResource,
  deleteLessonResource,
  publishLesson,
  setLessonQuestions,
  updateLesson,
  type LessonDetail,
  type LessonInput,
  type LessonType,
} from '@/lib/courses';
import { legacyContentToDocument } from '@/lib/legacy-lesson-content';

type LessonDraft = {
  title: string;
  slug: string;
  description: string;
  type: LessonType;
  videoUrl: string;
  duration: number;
  isFreePreview: boolean;
  learningObjectives: string[];
  difficulty: 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
  seoTitle: string;
  seoDescription: string;
  featuredImage: string;
  contentBlocks: LessonContentDocument;
};

type SaveDraftVariables = {
  input: LessonInput;
  draft: LessonDraft;
};

const defaultDraft: LessonDraft = {
  title: '',
  slug: '',
  description: '',
  type: 'ARTICLE',
  videoUrl: '',
  duration: 0,
  isFreePreview: false,
  learningObjectives: [],
  difficulty: 'BEGINNER',
  seoTitle: '',
  seoDescription: '',
  featuredImage: '',
  contentBlocks: { version: 1, blocks: [] },
};

function draftFromLesson(
  lesson: LessonDetail,
): { draft: LessonDraft; contentError?: string } {
  const versions = lesson.adminContentVersions;
  const storedDocument = versions?.draft ?? versions?.published;
  const parsedDocument = storedDocument
    ? lessonContentDocumentSchema.safeParse(storedDocument)
    : null;

  if (parsedDocument && !parsedDocument.success) {
    return {
      draft: {
        ...defaultDraft,
        title: lesson.title,
        slug: lesson.slug,
        description: lesson.description ?? '',
      },
      contentError: `Saved lesson content is invalid: ${parsedDocument.error.issues[0]?.message ?? 'unknown validation error'}`,
    };
  }

  return {
    draft: {
      title: lesson.title,
      slug: lesson.slug,
      description: lesson.description ?? '',
      type: lesson.type,
      videoUrl: lesson.videoUrl ?? '',
      duration: lesson.duration,
      isFreePreview: lesson.isFreePreview,
      learningObjectives: lesson.learningObjectives ?? [],
      difficulty: lesson.difficulty ?? 'BEGINNER',
      seoTitle: lesson.seoTitle ?? '',
      seoDescription: lesson.seoDescription ?? '',
      featuredImage: lesson.featuredImage ?? '',
      contentBlocks:
        parsedDocument?.success
          ? parsedDocument.data
          : legacyContentToDocument(lesson.content),
    },
  };
}

function lessonInput(draft: LessonDraft, expectedUpdatedAt: string): LessonInput {
  return {
    title: draft.title.trim(),
    slug: draft.slug.trim() || undefined,
    description: draft.description.trim(),
    type: draft.type,
    videoUrl: draft.videoUrl.trim(),
    duration: draft.duration,
    isFreePreview: draft.isFreePreview,
    learningObjectives: draft.learningObjectives,
    difficulty: draft.difficulty,
    seoTitle: draft.seoTitle.trim(),
    seoDescription: draft.seoDescription.trim(),
    featuredImage: draft.featuredImage.trim(),
    contentBlocks: draft.contentBlocks,
    expectedUpdatedAt,
  };
}

function slugFromTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function LessonEditorPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const lessonQuery = useQuery(adminLessonDetailOptions(lessonId));
  const courseQuery = useQuery(adminCourseDetailOptions(courseId));
  const lesson = lessonQuery.data;
  const initializedLessonId = useRef('');
  const baselineRef = useRef('');
  const [draft, setDraft] = useState<LessonDraft>(defaultDraft);
  const [contentError, setContentError] = useState('');
  const [savedUpdatedAt, setSavedUpdatedAt] = useState<string>();
  const [activeView, setActiveView] = useState<'content' | 'preview'>('content');
  const [questionSearch, setQuestionSearch] = useState('');
  const [selectedQuestionIds, setSelectedQuestionIds] = useState<string[]>([]);
  const [resourceTitle, setResourceTitle] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');

  const questionsQuery = useQuery(adminCourseQuestionsOptions(questionSearch));
  const hasUnsavedChanges = useMemo(
    () => Boolean(baselineRef.current && JSON.stringify(draft) !== baselineRef.current),
    [draft],
  );

  useEffect(() => {
    if (!lesson || initializedLessonId.current === lesson.id) return;
    const loaded = draftFromLesson(lesson);
    setDraft(loaded.draft);
    setContentError(loaded.contentError ?? '');
    setSelectedQuestionIds(lesson.relatedQuestions.map((question) => question.id));
    setSavedUpdatedAt(lesson.updatedAt);
    baselineRef.current = JSON.stringify(loaded.draft);
    initializedLessonId.current = lesson.id;
  }, [lesson]);

  const updateLessonMutation = useMutation({
    mutationFn: ({ input }: SaveDraftVariables) => updateLesson(lessonId, input),
    onSuccess: async (savedLesson, { draft: savedDraft }) => {
      baselineRef.current = JSON.stringify(savedDraft);
      setSavedUpdatedAt(savedLesson.updatedAt);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'courses', courseId] }),
      ]);
      toast.success('Lesson draft saved');
    },
    onError: (error: Error) => {
      toast.error(`Failed to save lesson: ${error.message}`);
    },
  });

  const publishMutation = useMutation({
    mutationFn: () => publishLesson(lessonId),
    onSuccess: async (publishedLesson) => {
      setSavedUpdatedAt(publishedLesson.updatedAt);
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] }),
        queryClient.invalidateQueries({ queryKey: ['admin', 'courses', courseId] }),
      ]);
      toast.success('Lesson published');
    },
    onError: (error: Error) => {
      toast.error(`Failed to publish lesson: ${error.message}`);
    },
  });

  const resourceCreateMutation = useMutation({
    mutationFn: () =>
      createLessonResource(lessonId, {
        title: resourceTitle.trim(),
        type: 'LINK',
        url: resourceUrl.trim(),
      }),
    onSuccess: async () => {
      setResourceTitle('');
      setResourceUrl('');
      await queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] });
      toast.success('Resource added');
    },
    onError: (error: Error) => toast.error(`Could not add resource: ${error.message}`),
  });

  const resourceDeleteMutation = useMutation({
    mutationFn: deleteLessonResource,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] });
      toast.success('Resource removed');
    },
    onError: (error: Error) => toast.error(`Could not remove resource: ${error.message}`),
  });

  const questionsMutation = useMutation({
    mutationFn: (questionIds: string[]) => setLessonQuestions(lessonId, questionIds),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] });
      toast.success('Practice questions updated');
    },
    onError: (error: Error) => toast.error(`Could not update questions: ${error.message}`),
  });

  const saveDraft = useCallback(async (): Promise<boolean> => {
    if (!lesson || updateLessonMutation.isPending) return false;
    if (!draft.title.trim()) {
      toast.error('Lesson title is required');
      return false;
    }
    if (contentError) {
      toast.error(contentError);
      return false;
    }
    const validation = lessonContentDocumentSchema.safeParse(draft.contentBlocks);
    if (!validation.success) {
      toast.error(`Fix lesson content before saving: ${validation.error.issues[0]?.message}`);
      return false;
    }
    try {
      const submittedDraft = {
        ...draft,
        slug: draft.slug.trim() || slugFromTitle(draft.title),
      };
      setDraft(submittedDraft);
      await updateLessonMutation.mutateAsync({
        input: lessonInput(submittedDraft, savedUpdatedAt ?? lesson.updatedAt),
        draft: submittedDraft,
      });
      return true;
    } catch {
      return false;
    }
  }, [contentError, draft, lesson, savedUpdatedAt, updateLessonMutation]);

  const handlePublish = async () => {
    if (await saveDraft()) {
      await publishMutation.mutateAsync();
    }
  };

  useEffect(() => {
    if (!hasUnsavedChanges) return;
    const timer = window.setTimeout(() => {
      void saveDraft();
    }, 30_000);
    return () => window.clearTimeout(timer);
  }, [hasUnsavedChanges, saveDraft]);

  useEffect(() => {
    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      if (!hasUnsavedChanges) return;
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  const updateDraft = <K extends keyof LessonDraft>(
    key: K,
    value: LessonDraft[K],
  ) => setDraft((current) => ({ ...current, [key]: value }));

  if (lessonQuery.isPending) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="mr-3 h-5 w-5 animate-spin" />
        <span>Loading lesson...</span>
      </div>
    );
  }

  if (lessonQuery.isError || !lesson) {
    return (
      <main className="mx-auto max-w-3xl space-y-4 px-5 py-12">
        <h1 className="text-xl font-semibold">Could not load this lesson</h1>
        <p role="alert" className="text-sm text-destructive">
          {lessonQuery.error?.message ?? 'The lesson query returned no lesson.'}
        </p>
        <Button
          variant="outline"
          onClick={() => router.push(`/admin/courses/${courseId}/builder`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Course Builder
        </Button>
      </main>
    );
  }

  const updateObjectives = (value: string) =>
    updateDraft(
      'learningObjectives',
      value.split('\n').map((item) => item.trim()).filter(Boolean),
    );

  return (
    <div className="lesson-editor-shell min-h-screen bg-muted/20">
      <header className="sticky top-0 z-40 flex min-h-16 items-center justify-between gap-3 border-b bg-background px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            aria-label="Back to course builder"
            onClick={() => router.push(`/admin/courses/${courseId}/builder`)}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0">
            <h1 className="truncate font-semibold">{draft.title || 'Edit lesson'}</h1>
            <p className="truncate text-xs text-muted-foreground">
              {lesson.module.course.title} / {lesson.module.title}
            </p>
          </div>
          <Badge variant={lesson.isPublished ? 'default' : 'outline'}>
            {lesson.isPublished ? 'Published' : 'Draft'}
          </Badge>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {hasUnsavedChanges ? (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              Unsaved changes
            </span>
          ) : (
            <span className="hidden text-xs text-muted-foreground sm:inline">
              All changes saved
            </span>
          )}
          <Button
            size="sm"
            variant="outline"
            disabled={!hasUnsavedChanges || updateLessonMutation.isPending}
            onClick={() => void saveDraft()}
          >
            {updateLessonMutation.isPending ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            Save draft
          </Button>
          <Button
            size="sm"
            disabled={publishMutation.isPending || updateLessonMutation.isPending}
            onClick={() => void handlePublish()}
          >
            {publishMutation.isPending ? 'Publishing...' : 'Publish'}
          </Button>
        </div>
      </header>

      <div className="grid min-h-[calc(100vh-4rem)] grid-cols-1 xl:grid-cols-[250px_minmax(0,1fr)_310px]">
        <aside className="border-b bg-background p-4 xl:border-b-0 xl:border-r">
          <div className="mb-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Course structure
              </p>
              <h2 className="mt-1 font-semibold">{lesson.module.course.title}</h2>
            </div>
            <Button asChild size="icon" variant="ghost" aria-label="Manage course structure">
              <Link href={`/admin/courses/${courseId}/builder`}>
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          {courseQuery.isError ? (
            <p role="alert" className="text-sm text-destructive">
              Course navigation failed: {courseQuery.error.message}
            </p>
          ) : courseQuery.data ? (
            <nav aria-label="Course lessons" className="space-y-3">
              {courseQuery.data.modules.map((module) => (
                <details key={module.id} open={module.id === lesson.module.id}>
                  <summary className="cursor-pointer text-sm font-medium">
                    {module.title}
                  </summary>
                  <ul className="mt-2 space-y-1 border-l pl-3">
                    {module.lessons.map((item) => (
                      <li key={item.id}>
                        <Link
                          href={`/admin/courses/${courseId}/lessons/${item.id}/edit`}
                          aria-current={item.id === lesson.id ? 'page' : undefined}
                          className={`block rounded-md px-2 py-2 text-sm ${
                            item.id === lesson.id
                              ? 'bg-primary/10 font-medium text-primary'
                              : 'text-muted-foreground hover:bg-muted'
                          }`}
                        >
                          <span className="block truncate">{item.title}</span>
                          <span className="mt-1 block text-xs">
                            {item.isPublished ? 'Published' : 'Draft'}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </details>
              ))}
            </nav>
          ) : (
            <p className="text-sm text-muted-foreground">Loading course outline...</p>
          )}
          <Link
            href={`/admin/courses/${courseId}/builder`}
            className="mt-5 inline-block text-sm text-primary underline"
          >
            Manage modules and lessons
          </Link>
        </aside>

        <main className="min-w-0 p-4 md:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <div>
              <p className="text-sm text-muted-foreground">Lesson content</p>
              <h2 className="text-xl font-semibold">Authoring workspace</h2>
            </div>
            <div className="flex rounded-md border bg-background p-1">
              <Button
                size="sm"
                variant={activeView === 'content' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('content')}
              >
                Edit
              </Button>
              <Button
                size="sm"
                variant={activeView === 'preview' ? 'secondary' : 'ghost'}
                onClick={() => setActiveView('preview')}
              >
                <Eye className="mr-2 h-4 w-4" /> Preview
              </Button>
            </div>
          </div>
          {contentError ? (
            <div role="alert" className="mb-4 rounded-lg border border-destructive/40 p-4 text-sm text-destructive">
              {contentError} Do not save until the stored content has been repaired.
            </div>
          ) : null}
          {activeView === 'content' ? (
            <LessonBlockEditor
              document={draft.contentBlocks}
              onChange={(contentBlocks) => {
                setContentError('');
                updateDraft('contentBlocks', contentBlocks);
              }}
            />
          ) : (
            <article className="rounded-xl border bg-background p-5 md:p-8">
              <p className="text-xs font-semibold uppercase tracking-wide text-primary">
                Student preview
              </p>
              <h1 className="mt-2 text-3xl font-bold">{draft.title}</h1>
              {draft.description ? (
                <p className="mt-3 text-muted-foreground">{draft.description}</p>
              ) : null}
              <div className="prose prose-neutral mt-6 max-w-none dark:prose-invert">
                <LessonContentRenderer
                  document={draft.contentBlocks}
                  showTableOfContents
                />
              </div>
            </article>
          )}
        </main>

        <aside className="space-y-6 border-t bg-background p-4 xl:border-l xl:border-t-0">
          <section className="space-y-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Settings
              </p>
              <h2 className="mt-1 font-semibold">Lesson details</h2>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-title">Title</Label>
              <Input
                id="lesson-title"
                value={draft.title}
                onChange={(event) => updateDraft('title', event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-slug">Slug</Label>
              <Input
                id="lesson-slug"
                value={draft.slug}
                onChange={(event) => updateDraft('slug', event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-description">Description</Label>
              <Textarea
                id="lesson-description"
                value={draft.description}
                onChange={(event) => updateDraft('description', event.target.value)}
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label htmlFor="lesson-type">Type</Label>
                <Select
                  value={draft.type}
                  onValueChange={(value: LessonType) => updateDraft('type', value)}
                >
                  <SelectTrigger id="lesson-type"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ARTICLE">Article</SelectItem>
                    <SelectItem value="VIDEO">Video</SelectItem>
                    <SelectItem value="PDF">PDF</SelectItem>
                    <SelectItem value="QUIZ">Quiz</SelectItem>
                    <SelectItem value="LIVE">Live</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="lesson-difficulty">Difficulty</Label>
                <Select
                  value={draft.difficulty}
                  onValueChange={(value: LessonDraft['difficulty']) =>
                    updateDraft('difficulty', value)
                  }
                >
                  <SelectTrigger id="lesson-difficulty"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BEGINNER">Beginner</SelectItem>
                    <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                    <SelectItem value="ADVANCED">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="lesson-duration">Estimated duration (minutes)</Label>
              <Input
                id="lesson-duration"
                type="number"
                min={0}
                value={draft.duration}
                onChange={(event) =>
                  updateDraft('duration', Math.max(0, Number(event.target.value) || 0))
                }
              />
            </div>
            {draft.type === 'VIDEO' ? (
              <div className="space-y-2">
                <Label htmlFor="lesson-video">Lesson video URL</Label>
                <Input
                  id="lesson-video"
                  value={draft.videoUrl}
                  onChange={(event) => updateDraft('videoUrl', event.target.value)}
                  placeholder="https://..."
                />
              </div>
            ) : null}
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={draft.isFreePreview}
                onChange={(event) => updateDraft('isFreePreview', event.target.checked)}
              />
              Free preview
            </label>
            <div className="space-y-2">
              <Label htmlFor="lesson-objectives">Learning objectives (one per line)</Label>
              <Textarea
                id="lesson-objectives"
                value={draft.learningObjectives.join('\n')}
                onChange={(event) => updateObjectives(event.target.value)}
                rows={4}
              />
            </div>
          </section>

          <section className="space-y-4 border-t pt-5">
            <h2 className="font-semibold">SEO and featured image</h2>
            <div className="space-y-2">
              <Label htmlFor="seo-title">SEO title</Label>
              <Input
                id="seo-title"
                value={draft.seoTitle}
                onChange={(event) => updateDraft('seoTitle', event.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="seo-description">SEO description</Label>
              <Textarea
                id="seo-description"
                value={draft.seoDescription}
                onChange={(event) => updateDraft('seoDescription', event.target.value)}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="featured-image">Featured image URL</Label>
              <Input
                id="featured-image"
                value={draft.featuredImage}
                onChange={(event) => updateDraft('featuredImage', event.target.value)}
                placeholder="https://..."
              />
            </div>
          </section>

          <section className="space-y-4 border-t pt-5">
            <div>
              <h2 className="font-semibold">Practice questions</h2>
              <p className="text-xs text-muted-foreground">
                Select questions from the existing question bank.
              </p>
            </div>
            <Input
              aria-label="Search question bank"
              value={questionSearch}
              onChange={(event) => setQuestionSearch(event.target.value)}
              placeholder="Search questions"
            />
            {questionsQuery.isError ? (
              <p role="alert" className="text-sm text-destructive">
                Could not load questions: {questionsQuery.error.message}
              </p>
            ) : questionsQuery.isPending ? (
              <p className="text-sm text-muted-foreground">Loading question bank...</p>
            ) : (
              <div className="max-h-64 space-y-2 overflow-y-auto">
                {questionsQuery.data.map((question) => (
                  <label key={question.id} className="flex gap-2 rounded-md border p-2 text-xs">
                    <input
                      type="checkbox"
                      checked={selectedQuestionIds.includes(question.id)}
                      onChange={(event) =>
                        setSelectedQuestionIds((current) =>
                          event.target.checked
                            ? [...current, question.id]
                            : current.filter((id) => id !== question.id),
                        )
                      }
                    />
                    <span className="min-w-0">
                      <span className="line-clamp-2 block">{question.stem}</span>
                      <span className="mt-1 block text-muted-foreground">
                        {question.subject} / {question.chapter}
                      </span>
                    </span>
                  </label>
                ))}
              </div>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="w-full"
              disabled={questionsMutation.isPending}
              onClick={() => questionsMutation.mutate(selectedQuestionIds)}
            >
              {questionsMutation.isPending ? 'Updating...' : 'Save practice questions'}
            </Button>
          </section>

          <section className="space-y-4 border-t pt-5">
            <div>
              <h2 className="font-semibold">Resources</h2>
              <p className="text-xs text-muted-foreground">Add links and study materials.</p>
            </div>
            {lesson.resources.map((resource) => (
              <div key={resource.id} className="flex items-start justify-between gap-2 rounded-md border p-2">
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 break-words text-sm text-primary underline"
                >
                  {resource.title}
                </a>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${resource.title}`}
                  disabled={resourceDeleteMutation.isPending}
                  onClick={() => resourceDeleteMutation.mutate(resource.id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <div className="space-y-2">
              <Input
                aria-label="Resource title"
                value={resourceTitle}
                onChange={(event) => setResourceTitle(event.target.value)}
                placeholder="Resource title"
              />
              <Input
                aria-label="Resource URL"
                value={resourceUrl}
                onChange={(event) => setResourceUrl(event.target.value)}
                placeholder="https://..."
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="w-full"
                disabled={
                  resourceCreateMutation.isPending ||
                  !resourceTitle.trim() ||
                  !resourceUrl.trim()
                }
                onClick={() => resourceCreateMutation.mutate()}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add resource
              </Button>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
