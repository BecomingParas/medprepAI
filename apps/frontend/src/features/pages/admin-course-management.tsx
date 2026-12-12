'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import {
  adminCoursesOptions,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  type Course,
  type CourseInput,
  type CourseLevel,
  type CourseStatus,
} from '@/lib/courses';

const levelLabels: Record<CourseLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

const statusColors: Record<CourseStatus, 'default' | 'outline' | 'secondary' | 'destructive'> = {
  DRAFT: 'outline',
  REVIEW: 'secondary',
  PUBLISHED: 'default',
  ARCHIVED: 'destructive',
};

function newCourse(): CourseInput {
  return {
    title: '',
    slug: '',
    description: '',
    thumbnail: '',
    level: 'BEGINNER',
    price: 0,
    currency: 'NPR',
    isFeatured: false,
  };
}

function toInput(course: Course): CourseInput {
  return {
    title: course.title,
    slug: course.slug,
    description: course.description,
    thumbnail: course.thumbnail,
    level: course.level,
    price: course.price,
    currency: course.currency,
    isFeatured: course.isFeatured,
  };
}

function slugFromTitle(title: string) {
  return title
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

type EditingCourse = CourseInput & { id?: string };

export default function AdminCourseManagement() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const coursesQuery = useQuery(adminCoursesOptions());
  const [editing, setEditing] = useState<EditingCourse | null>(null);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] });
  };
  const onError = (error: Error) => toast.error(error.message);

  const createMutation = useMutation({
    mutationFn: createCourse,
    onSuccess: async (course) => {
      toast.success('Course created.');
      setEditing(null);
      await refresh();
      // Navigate to course builder
      router.push(`/admin/courses/${course.id}/builder`);
    },
    onError,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: string; input: CourseInput }) =>
      updateCourse(id, input),
    onSuccess: async () => {
      toast.success('Course updated.');
      setEditing(null);
      await refresh();
    },
    onError,
  });

  const deleteMutation = useMutation({
    mutationFn: deleteCourse,
    onSuccess: async () => {
      toast.success('Course deleted.');
      await refresh();
    },
    onError,
  });

  const publishMutation = useMutation({
    mutationFn: publishCourse,
    onSuccess: async () => {
      toast.success('Course published.');
      await refresh();
    },
    onError,
  });

  function updateEditing(update: Partial<EditingCourse>) {
    setEditing((current) => (current ? { ...current, ...update } : current));
  }

  function handleSave() {
    if (!editing) return;

    if (editing.id) {
      updateMutation.mutate({ id: editing.id, input: editing });
    } else {
      createMutation.mutate(editing);
    }
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <Link
        href="/admin"
        className="text-sm font-medium text-muted-foreground hover:text-foreground"
      >
        Administration
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-accent">
            <BookOpen aria-hidden="true" className="size-3.5" />
            Course management
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">Courses</h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Create and manage MBBS entrance preparation courses. Add subjects, chapters and theory content.
          </p>
        </div>
        <Button onClick={() => setEditing(newCourse())}>
          <Plus aria-hidden="true" className="size-4" />
          Create course
        </Button>
      </div>

      {coursesQuery.isPending && (
        <p className="mt-8 text-sm text-muted-foreground">Loading courses…</p>
      )}
      {coursesQuery.isError && (
        <p role="alert" className="mt-8 text-sm text-destructive">
          Could not load courses: {coursesQuery.error.message}
        </p>
      )}
      {coursesQuery.isSuccess && (
        <ul className="mt-8 space-y-3">
          {coursesQuery.data.map((course) => (
            <li
              key={course.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-5"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold text-lg">{course.title}</h2>
                  <Badge variant={statusColors[course.status]}>
                    {course.status}
                  </Badge>
                  <Badge variant="secondary">{levelLabels[course.level]}</Badge>
                  {course.isFeatured && (
                    <Badge variant="default">Featured</Badge>
                  )}
                </div>
                {course.description && (
                  <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                    {course.description}
                  </p>
                )}
                <div className="mt-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span>/{course.slug}</span>
                  {(course as any)._count && (
                    <>
                      <span>·</span>
                      <span>{(course as any)._count.modules} modules</span>
                      <span>·</span>
                      <span>{(course as any)._count.enrollments} students</span>
                    </>
                  )}
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/admin/courses/${course.id}/builder`)}
                >
                  <Eye aria-hidden="true" className="size-4 mr-1.5" />
                  Build
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Edit ${course.title}`}
                  onClick={() => setEditing({ ...toInput(course), id: course.id })}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                </Button>
                {course.status === 'DRAFT' && (
                  <Button
                    variant="default"
                    size="sm"
                    onClick={() => publishMutation.mutate(course.id)}
                    disabled={publishMutation.isPending}
                  >
                    Publish
                  </Button>
                )}
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Delete ${course.title}`}
                    >
                      <Trash2
                        aria-hidden="true"
                        className="size-4 text-destructive"
                      />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this course?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This will permanently delete "{course.title}" and all its modules and lessons. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(course.id)}
                        className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
          {coursesQuery.data.length === 0 && (
            <li className="rounded-xl border border-dashed p-12 text-center text-sm text-muted-foreground">
              No courses yet. Create your first MBBS entrance preparation course.
            </li>
          )}
        </ul>
      )}

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {editing?.id ? 'Edit course' : 'Create course'}
            </DialogTitle>
            <DialogDescription>
              Configure course details. Add modules and lessons in the course builder.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                handleSave();
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label htmlFor="course-title">Course title</Label>
                  <Input
                    id="course-title"
                    value={editing.title}
                    onChange={(event) => {
                      const title = event.target.value;
                      setEditing((current) =>
                        current
                          ? {
                              ...current,
                              title,
                              slug:
                                current.slug === slugFromTitle(current.title)
                                  ? slugFromTitle(title)
                                  : current.slug,
                            }
                          : current,
                      );
                    }}
                    placeholder="MBBS Entrance Preparation 2027"
                    required
                    maxLength={200}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-slug">URL slug</Label>
                  <Input
                    id="course-slug"
                    value={editing.slug}
                    onChange={(event) =>
                      updateEditing({ slug: event.target.value })
                    }
                    placeholder="mbbs-entrance-2027"
                    pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
                    required
                    maxLength={220}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-level">Level</Label>
                  <Select
                    value={editing.level}
                    onValueChange={(level) =>
                      updateEditing({ level: level as CourseLevel })
                    }
                  >
                    <SelectTrigger id="course-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(levelLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-description">Description</Label>
                <Textarea
                  id="course-description"
                  value={editing.description}
                  onChange={(event) =>
                    updateEditing({ description: event.target.value })
                  }
                  placeholder="Comprehensive MBBS entrance exam preparation covering Physics, Chemistry and Biology..."
                  rows={3}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="course-thumbnail">Thumbnail URL</Label>
                <Input
                  id="course-thumbnail"
                  type="url"
                  value={editing.thumbnail}
                  onChange={(event) =>
                    updateEditing({ thumbnail: event.target.value })
                  }
                  placeholder="https://..."
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-2">
                  <Label htmlFor="course-price">Price</Label>
                  <Input
                    id="course-price"
                    type="number"
                    min={0}
                    step={0.01}
                    value={editing.price}
                    onChange={(event) =>
                      updateEditing({ price: Number(event.target.value) })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="course-currency">Currency</Label>
                  <Input
                    id="course-currency"
                    value={editing.currency}
                    onChange={(event) =>
                      updateEditing({ currency: event.target.value })
                    }
                    maxLength={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>&nbsp;</Label>
                  <label className="flex h-10 items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={editing.isFeatured}
                      onChange={(event) =>
                        updateEditing({ isFeatured: event.target.checked })
                      }
                      className="size-4 accent-primary"
                    />
                    Featured course
                  </label>
                </div>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {createMutation.isPending || updateMutation.isPending
                    ? 'Saving…'
                    : editing.id
                    ? 'Save changes'
                    : 'Create course'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
