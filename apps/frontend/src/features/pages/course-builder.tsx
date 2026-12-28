'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  ArrowLeft,
  GripVertical,
  Plus,
  Pencil,
  Trash2,
  EyeOff,
  BookOpen,
  FileText,
  ListChecks,
} from 'lucide-react';
import Link from 'next/link';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  adminCourseDetailOptions,
  adminCourseQuestionsOptions,
  createModule,
  updateModule,
  deleteModule,
  createLesson,
  updateLesson,
  deleteLesson,
  publishCourse,
  setLessonQuestions,
  type CourseQuestion,
  type Lesson,
  type ModuleInput,
  type LessonInput,
} from '@/lib/courses';

type CourseBuilderProps = {
  courseId: string;
};

type EditingModule = ModuleInput & { id?: string };
type EditingLesson = LessonInput & { id?: string };

function slugFromTitle(title: string) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function CourseBuilder({ courseId }: CourseBuilderProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const courseQuery = useQuery(adminCourseDetailOptions(courseId));
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [editingModule, setEditingModule] = useState<EditingModule | null>(null);
  const [editingLesson, setEditingLesson] = useState<EditingLesson | null>(null);
  const [questionLesson, setQuestionLesson] = useState<Lesson | null>(null);
  const [questionIds, setQuestionIds] = useState<string[]>([]);
  const [questionSearch, setQuestionSearch] = useState('');
  const questionsQuery = useQuery({
    ...adminCourseQuestionsOptions(questionSearch),
    enabled: questionLesson !== null,
  });

  const course = courseQuery.data;
  const modules = course?.modules || [];
  const selectedModule = modules.find((m) => m.id === selectedModuleId);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'courses', courseId] });
  };
  const onError = (error: Error) => toast.error(error.message);

  // Module mutations
  const createModuleMutation = useMutation({
    mutationFn: (input: ModuleInput) => createModule(courseId, input),
    onSuccess: async () => {
      toast.success('Module created.');
      setEditingModule(null);
      await refresh();
    },
    onError,
  });

  const updateModuleMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: ModuleInput }) =>
      updateModule(id, input),
    onSuccess: async () => {
      toast.success('Module updated.');
      setEditingModule(null);
      await refresh();
    },
    onError,
  });

  const deleteModuleMutation = useMutation({
    mutationFn: deleteModule,
    onSuccess: async () => {
      toast.success('Module deleted.');
      setSelectedModuleId(null);
      await refresh();
    },
    onError,
  });

  // Lesson mutations
  const createLessonMutation = useMutation({
    mutationFn: ({ moduleId, input }: { moduleId: string; input: LessonInput }) =>
      createLesson(moduleId, input),
    onSuccess: async () => {
      toast.success('Lesson created.');
      setEditingLesson(null);
      await refresh();
    },
    onError,
  });

  const updateLessonMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: LessonInput }) =>
      updateLesson(id, input),
    onSuccess: async () => {
      toast.success('Lesson updated.');
      setEditingLesson(null);
      await refresh();
    },
    onError,
  });

  const deleteLessonMutation = useMutation({
    mutationFn: deleteLesson,
    onSuccess: async () => {
      toast.success('Lesson deleted.');
      await refresh();
    },
    onError,
  });

  const setLessonQuestionsMutation = useMutation({
    mutationFn: ({
      lessonId,
      selectedQuestionIds,
    }: {
      lessonId: string;
      selectedQuestionIds: string[];
    }) => setLessonQuestions(lessonId, selectedQuestionIds),
    onSuccess: async () => {
      toast.success('Lesson questions updated.');
      setQuestionLesson(null);
      setQuestionIds([]);
      setQuestionSearch('');
      await refresh();
    },
    onError,
  });

  const publishCourseMutation = useMutation({
    mutationFn: () => publishCourse(courseId),
    onSuccess: async () => {
      toast.success('Course published!');
      await refresh();
    },
    onError,
  });

  function handleSaveModule() {
    if (!editingModule) return;

    if (editingModule.id) {
      updateModuleMutation.mutate({ id: editingModule.id, input: editingModule });
    } else {
      createModuleMutation.mutate(editingModule);
    }
  }

  function handleSaveLesson() {
    if (!editingLesson || !selectedModuleId) return;

    if (editingLesson.id) {
      updateLessonMutation.mutate({ id: editingLesson.id, input: editingLesson });
    } else {
      createLessonMutation.mutate({ moduleId: selectedModuleId, input: editingLesson });
    }
  }

  function openQuestionManager(lesson: Lesson) {
    setQuestionLesson(lesson);
    setQuestionIds(
      lesson.lessonQuestions?.map(({ question }) => question.id) ?? [],
    );
    setQuestionSearch('');
  }

  function toggleQuestion(questionId: string, checked: boolean) {
    setQuestionIds((current) =>
      checked
        ? current.includes(questionId)
          ? current
          : [...current, questionId]
        : current.filter((id) => id !== questionId),
    );
  }

  const availableQuestions = Array.from(
    new Map(
      [
        ...(questionLesson?.lessonQuestions?.map(({ question }) => question) ??
          []),
        ...(questionsQuery.data ?? []),
      ].map((question) => [question.id, question] as const),
    ).values(),
  );

  if (courseQuery.isPending) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading course...</p>
      </div>
    );
  }

  if (courseQuery.isError || !course) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-destructive">Failed to load course</p>
          {courseQuery.error ? (
            <p role="alert" className="mt-2 max-w-xl text-sm text-muted-foreground">
              {courseQuery.error.message}
            </p>
          ) : null}
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => void courseQuery.refetch()}
          >
            Retry
          </Button>
          <Button variant="outline" className="mt-4" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* Header */}
      <div className="border-b bg-background">
        <div className="container mx-auto flex items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-4">
            <Link href="/admin/content-courses">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="size-4" />
              </Button>
            </Link>
            <div>
              <h1 className="text-xl font-bold">{course.title}</h1>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant={course.status === 'PUBLISHED' ? 'default' : 'outline'}>
                  {course.status}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {modules.length} modules · {modules.reduce((sum, m) => sum + m.lessons.length, 0)} lessons
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {course.status === 'DRAFT' && (
              <Button
                onClick={() => publishCourseMutation.mutate()}
                disabled={publishCourseMutation.isPending || modules.length === 0}
              >
                Publish Course
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex flex-1">
        {/* Left Sidebar - Modules */}
        <div className="w-80 border-r bg-muted/30">
          <div className="border-b p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Modules</h2>
              <Button
                size="sm"
                onClick={() => setEditingModule({ title: '', description: '', isPublished: false })}
              >
                <Plus className="size-4 mr-1.5" />
                Add
              </Button>
            </div>
          </div>
          <div className="p-2">
            {modules.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted-foreground">
                No modules yet. Add your first module to get started.
              </div>
            ) : (
              <div className="space-y-1">
                {modules.map((module) => (
                  <button
                    key={module.id}
                    onClick={() => setSelectedModuleId(module.id)}
                    className={`flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-muted ${
                      selectedModuleId === module.id ? 'bg-muted' : ''
                    }`}
                  >
                    <GripVertical className="size-4 shrink-0 text-muted-foreground" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium text-sm">{module.title}</span>
                        {!module.isPublished && (
                          <EyeOff className="size-3 shrink-0 text-muted-foreground" />
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {module.lessons.length} lessons
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Main Area - Lessons */}
        <div className="flex-1">
          {!selectedModule ? (
            <div className="flex h-full items-center justify-center">
              <div className="text-center">
                <BookOpen className="mx-auto size-12 text-muted-foreground/50" />
                <p className="mt-4 font-medium text-muted-foreground">
                  Select a module to view lessons
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  or create your first module to get started
                </p>
              </div>
            </div>
          ) : (
            <div className="p-6">
              <div className="mb-6 flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-3">
                    <h2 className="text-2xl font-bold">{selectedModule.title}</h2>
                    {!selectedModule.isPublished && (
                      <Badge variant="outline">Draft</Badge>
                    )}
                  </div>
                  {selectedModule.description && (
                    <p className="mt-1 text-sm text-muted-foreground">
                      {selectedModule.description}
                    </p>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => setEditingModule({ ...selectedModule })}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="icon">
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete this module?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will permanently delete "{selectedModule.title}" and all its lessons.
                          This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteModuleMutation.mutate(selectedModule.id)}
                          className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                          Delete Module
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {/* Lessons List */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold">Lessons</h3>
                  <Button
                    size="sm"
                    onClick={() =>
                      setEditingLesson({
                        title: '',
                        description: '',
                        type: 'ARTICLE',
                        content: '',
                        duration: 0,
                        isFreePreview: false,
                        isPublished: false,
                      })
                    }
                  >
                    <Plus className="size-4 mr-1.5" />
                    Add Lesson
                  </Button>
                </div>

                {selectedModule.lessons.length === 0 ? (
                  <div className="rounded-lg border border-dashed p-12 text-center">
                    <FileText className="mx-auto size-10 text-muted-foreground/50" />
                    <p className="mt-3 font-medium text-muted-foreground">
                      No lessons in this module
                    </p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Add your first lesson to start building content
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {selectedModule.lessons.map((lesson, index) => (
                      <div
                        key={lesson.id}
                        className="flex items-center gap-3 rounded-lg border bg-card p-4 hover:bg-muted/50"
                      >
                        <GripVertical className="size-4 shrink-0 text-muted-foreground" />
                        <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted text-xs font-medium">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="font-medium">{lesson.title}</h4>
                            {!lesson.isPublished && (
                              <Badge variant="outline" className="text-xs">
                                Draft
                              </Badge>
                            )}
                            {lesson.isFreePreview && (
                              <Badge variant="secondary" className="text-xs">
                                Free
                              </Badge>
                            )}
                          </div>
                          {lesson.description && (
                            <p className="mt-0.5 text-sm text-muted-foreground line-clamp-1">
                              {lesson.description}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center justify-end gap-2">
                          <Badge variant="outline" className="text-xs">
                            {lesson.type}
                          </Badge>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => openQuestionManager(lesson)}
                            aria-label={`Manage questions for ${lesson.title}`}
                          >
                            <ListChecks className="size-4" />
                            <span className="ml-1">
                              MCQs ({lesson.lessonQuestions?.length ?? 0})
                            </span>
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => router.push(`/admin/courses/${courseId}/lessons/${lesson.id}/edit`)}
                            title="Edit lesson content"
                          >
                            <Pencil className="size-4" />
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="ghost" size="icon">
                                <Trash2 className="size-4 text-destructive" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete this lesson?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This will permanently delete "{lesson.title}". This action cannot
                                  be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteLessonMutation.mutate(lesson.id)}
                                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                >
                                  Delete Lesson
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Module Dialog */}
      <Dialog
        open={editingModule !== null}
        onOpenChange={(open) => !open && setEditingModule(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingModule?.id ? 'Edit Module' : 'Add Module'}</DialogTitle>
            <DialogDescription>
              Modules represent subjects or major topics in your course.
            </DialogDescription>
          </DialogHeader>
          {editingModule && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveModule();
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="module-title">Module Title</Label>
                <Input
                  id="module-title"
                  value={editingModule.title}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, title: e.target.value })
                  }
                  placeholder="e.g., Physics, Biology, Chemistry"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="module-description">Description (optional)</Label>
                <Textarea
                  id="module-description"
                  value={editingModule.description}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, description: e.target.value })
                  }
                  placeholder="Brief overview of this module"
                  rows={3}
                />
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editingModule.isPublished}
                  onChange={(e) =>
                    setEditingModule({ ...editingModule, isPublished: e.target.checked })
                  }
                  className="size-4 accent-primary"
                />
                Publish this module to students
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingModule(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createModuleMutation.isPending || updateModuleMutation.isPending
                  }
                >
                  {createModuleMutation.isPending || updateModuleMutation.isPending
                    ? 'Saving...'
                    : editingModule.id
                    ? 'Save Changes'
                    : 'Create Module'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* Lesson Dialog */}
      <Dialog
        open={editingLesson !== null}
        onOpenChange={(open) => !open && setEditingLesson(null)}
      >
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingLesson?.id ? 'Edit Lesson' : 'Add Lesson'}</DialogTitle>
            <DialogDescription>
              Create theory lessons, videos, quizzes, or other learning content.
            </DialogDescription>
          </DialogHeader>
          {editingLesson && (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                handleSaveLesson();
              }}
            >
              <div className="space-y-2">
                <Label htmlFor="lesson-title">Lesson Title</Label>
                <Input
                  id="lesson-title"
                  value={editingLesson.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditingLesson({
                      ...editingLesson,
                      title,
                      slug:
                        editingLesson.slug === slugFromTitle(editingLesson.title)
                          ? slugFromTitle(title)
                          : editingLesson.slug,
                    });
                  }}
                  placeholder="e.g., Introduction to Mechanics"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="lesson-description">Description (optional)</Label>
                <Textarea
                  id="lesson-description"
                  value={editingLesson.description}
                  onChange={(e) =>
                    setEditingLesson({ ...editingLesson, description: e.target.value })
                  }
                  placeholder="What students will learn in this lesson"
                  rows={2}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="lesson-duration">Duration (minutes)</Label>
                  <Input
                    id="lesson-duration"
                    type="number"
                    min={0}
                    value={editingLesson.duration}
                    onChange={(e) =>
                      setEditingLesson({
                        ...editingLesson,
                        duration: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>&nbsp;</Label>
                  <label className="flex h-10 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={editingLesson.isFreePreview}
                      onChange={(e) =>
                        setEditingLesson({
                          ...editingLesson,
                          isFreePreview: e.target.checked,
                        })
                      }
                      className="size-4 accent-primary"
                    />
                    Free preview
                  </label>
                </div>
              </div>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editingLesson.isPublished}
                  onChange={(e) =>
                    setEditingLesson({ ...editingLesson, isPublished: e.target.checked })
                  }
                  className="size-4 accent-primary"
                />
                Publish this lesson to students
              </label>
              <div className="rounded-lg border bg-muted/50 p-4">
                <p className="text-sm text-muted-foreground">
                  💡 After creating the lesson, click "Edit" to add theory content using the rich text editor.
                </p>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditingLesson(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    createLessonMutation.isPending || updateLessonMutation.isPending
                  }
                >
                  {createLessonMutation.isPending || updateLessonMutation.isPending
                    ? 'Saving...'
                    : editingLesson.id
                    ? 'Save Changes'
                    : 'Create Lesson'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Dialog
        open={questionLesson !== null}
        onOpenChange={(open) => {
          if (!open) setQuestionLesson(null);
        }}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Lesson question bank</DialogTitle>
            <DialogDescription>
              Select active MCQs for {questionLesson?.title}. Each question
              retains its subject and chapter association.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <Input
              value={questionSearch}
              onChange={(event) => setQuestionSearch(event.target.value)}
              placeholder="Search question, subject, or chapter"
              aria-label="Search question bank"
              maxLength={100}
            />
            <p className="text-sm text-muted-foreground" aria-live="polite">
              {questionIds.length} question{questionIds.length === 1 ? '' : 's'}{' '}
              selected
            </p>
            <p className="text-xs text-muted-foreground">
              Showing up to 100 active matches. Previously assigned archived
              questions can be removed but not newly assigned.
            </p>
            {questionsQuery.isPending && (
              <p className="text-sm text-muted-foreground">
                Loading questions…
              </p>
            )}
            {questionsQuery.isError && (
              <p role="alert" className="text-sm text-destructive">
                Could not load questions: {questionsQuery.error.message}
              </p>
            )}
            {questionsQuery.isSuccess && availableQuestions.length === 0 && (
              <p className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
                No questions match this search.
              </p>
            )}
            <ul className="max-h-[45vh] space-y-2 overflow-y-auto">
              {availableQuestions.map((question: CourseQuestion) => {
                const checked = questionIds.includes(question.id);
                return (
                  <li
                    key={question.id}
                    className="rounded-lg border p-3"
                  >
                    <label className="flex cursor-pointer items-start gap-3">
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={!checked && question.is_archived === true}
                        onChange={(event) =>
                          toggleQuestion(question.id, event.target.checked)
                        }
                        className="mt-1 size-4 accent-primary"
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap gap-2 text-xs">
                          <Badge variant="secondary">{question.subject}</Badge>
                          <Badge variant="outline">{question.chapter}</Badge>
                          <Badge variant="outline" className="capitalize">
                            {question.difficulty}
                          </Badge>
                          {question.is_archived && (
                            <Badge variant="destructive">Archived</Badge>
                          )}
                        </span>
                        <span className="mt-2 block text-sm">
                          {question.stem}
                        </span>
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setQuestionLesson(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                disabled={
                  !questionLesson ||
                  setLessonQuestionsMutation.isPending ||
                  questionsQuery.isPending
                }
                onClick={() => {
                  if (questionLesson) {
                    setLessonQuestionsMutation.mutate({
                      lessonId: questionLesson.id,
                      selectedQuestionIds: questionIds,
                    });
                  }
                }}
              >
                {setLessonQuestionsMutation.isPending
                  ? 'Saving…'
                  : 'Save questions'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
