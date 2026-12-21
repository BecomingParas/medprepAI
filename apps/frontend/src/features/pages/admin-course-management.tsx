'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Eye,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState, type MouseEvent } from 'react';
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
  adminCoursesPageOptions,
  adminInstructorsOptions,
  createCourse,
  updateCourse,
  deleteCourse,
  publishCourse,
  unpublishCourse,
  type Course,
  type CourseInput,
  type CourseLevel,
  type CourseStatus,
} from '@/lib/courses';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
} from '@/components/ui/pagination';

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
    instructorId: '',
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
    instructorId: course.instructor.id,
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
  const [editing, setEditing] = useState<EditingCourse | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | CourseStatus>('ALL');
  const [levelFilter, setLevelFilter] = useState<'ALL' | CourseLevel>('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'updated' | 'title'>('updated');
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(9);
  const coursesQuery = useQuery(
    adminCoursesPageOptions({
      limit: pageSize,
      offset: pageIndex * pageSize,
      search: search.trim() || undefined,
      status: statusFilter === 'ALL' ? undefined : statusFilter,
      level: levelFilter === 'ALL' ? undefined : levelFilter,
      featured: featuredOnly || undefined,
      sortBy: sortBy === 'title' ? 'TITLE_ASC' : 'UPDATED_DESC',
    }),
  );
  const instructorsQuery = useQuery(adminInstructorsOptions());

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses'] }),
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses-page'] }),
      queryClient.invalidateQueries({ queryKey: ['courses', 'published'] }),
    ]);
  };
  const onError = (error: Error) => toast.error(error.message);
  const courses = coursesQuery.data?.rows ?? [];
  const totalCourses = coursesQuery.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(totalCourses / pageSize));
  const courseStats = useMemo(
    () => ({
      total: totalCourses,
      published: courses.filter((course) => course.status === 'PUBLISHED').length,
      drafts: courses.filter(
        (course) => course.status === 'DRAFT' || course.status === 'REVIEW',
      ).length,
      enrollments: courses.reduce(
        (total, course) => total + (course._count?.enrollments ?? 0),
        0,
      ),
    }),
    [courses, totalCourses],
  );
  useEffect(() => {
    if (coursesQuery.isSuccess && pageIndex >= pageCount && pageIndex > 0) {
      setPageIndex(pageCount - 1);
    }
  }, [coursesQuery.isSuccess, pageCount, pageIndex]);
  const hasFilters =
    search.length > 0 ||
    statusFilter !== 'ALL' ||
    levelFilter !== 'ALL' ||
    featuredOnly;

  function clearFilters() {
    setSearch('');
    setStatusFilter('ALL');
    setLevelFilter('ALL');
    setFeaturedOnly(false);
    setPageIndex(0);
  }

  function changePage(nextPage: number) {
    setPageIndex(Math.max(0, Math.min(nextPage, pageCount - 1)));
  }

  function navigatePage(nextPage: number) {
    return (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      changePage(nextPage);
    };
  }

  const firstItem = totalCourses === 0 ? 0 : pageIndex * pageSize + 1;
  const lastItem = Math.min((pageIndex + 1) * pageSize, totalCourses);
  const firstVisiblePage = Math.max(
    0,
    Math.min(pageIndex - 2, pageCount - 5),
  );
  const visiblePages = Array.from(
    { length: Math.min(pageCount, 5) },
    (_, index) => firstVisiblePage + index,
  );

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

  const unpublishMutation = useMutation({
    mutationFn: unpublishCourse,
    onSuccess: async () => {
      toast.success('Course unpublished.');
      await refresh();
    },
    onError,
  });

  function updateEditing(update: Partial<EditingCourse>) {
    setEditing((current) => (current ? { ...current, ...update } : current));
  }

  function handleSave() {
    if (!editing) return;
    const { id, ...courseInput } = editing;
    const input = {
      ...courseInput,
      instructorId: courseInput.instructorId || undefined,
    };

    if (id) {
      updateMutation.mutate({ id, input });
    } else {
      createMutation.mutate(input);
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
            Create courses, organize lessons, and track publishing status and enrollment.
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
        <>
          <section
            aria-label="Course overview"
            className="mt-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
          >
            {[
              { label: 'Total courses', value: courseStats.total },
              { label: 'Published on this page', value: courseStats.published },
              { label: 'Draft / review on this page', value: courseStats.drafts },
              { label: 'Enrollments on this page', value: courseStats.enrollments },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl border bg-card p-4">
                <p className="text-sm text-muted-foreground">{stat.label}</p>
                <p className="mt-2 font-display text-2xl font-bold">
                  {stat.value}
                </p>
              </div>
            ))}
          </section>

          <div className="mt-8 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[minmax(16rem,1fr)_repeat(3,minmax(9rem,auto))_auto_auto]">
              <label className="relative">
                <Search
                  aria-hidden="true"
                  className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={search}
                  onChange={(event) => {
                    setSearch(event.target.value);
                    setPageIndex(0);
                  }}
                  placeholder="Search title, slug, or instructor"
                  aria-label="Search courses"
                  className="pl-9"
                />
              </label>
              <Select
                value={statusFilter}
                onValueChange={(value) => {
                  setStatusFilter(value as 'ALL' | CourseStatus)
                  setPageIndex(0);
                }}
              >
                <SelectTrigger aria-label="Filter by course status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All statuses</SelectItem>
                  {Object.keys(statusColors).map((status) => (
                    <SelectItem key={status} value={status}>
                      {status}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={levelFilter}
                onValueChange={(value) => {
                  setLevelFilter(value as 'ALL' | CourseLevel)
                  setPageIndex(0);
                }}
              >
                <SelectTrigger aria-label="Filter by course level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ALL">All levels</SelectItem>
                  {Object.entries(levelLabels).map(([level, label]) => (
                    <SelectItem key={level} value={level}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select
                value={sortBy}
                onValueChange={(value) => {
                  setSortBy(value as 'updated' | 'title')
                  setPageIndex(0);
                }}
              >
                <SelectTrigger aria-label="Sort courses">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="updated">Recently updated</SelectItem>
                  <SelectItem value="title">Title A–Z</SelectItem>
                </SelectContent>
              </Select>
              <Button
                type="button"
                variant={featuredOnly ? 'default' : 'outline'}
                aria-pressed={featuredOnly}
                onClick={() => {
                  setFeaturedOnly((current) => !current);
                  setPageIndex(0);
                }}
              >
                <Star aria-hidden="true" className="size-4" />
                Featured
              </Button>
              <Button
                type="button"
                variant="ghost"
                onClick={clearFilters}
                disabled={!hasFilters}
              >
                Clear
              </Button>
            </div>
            <p className="text-sm text-muted-foreground" aria-live="polite">
              Showing{' '}
              {totalCourses === 0 ? 0 : pageIndex * pageSize + 1}–
              {Math.min((pageIndex + 1) * pageSize, totalCourses)} of{' '}
              {totalCourses} courses
            </p>
          </div>
        </>
      )}
      {coursesQuery.isSuccess && (
        <ul className="mt-8 space-y-3">
          {courses.map((course) => (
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
                  {course._count && (
                    <>
                      <span>·</span>
                      <span>{course._count.modules} modules</span>
                      <span>·</span>
                      <span>{course._count.enrollments} students</span>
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
                {course.status === 'PUBLISHED' ? (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => unpublishMutation.mutate(course.id)}
                    disabled={unpublishMutation.isPending}
                  >
                    Unpublish
                  </Button>
                ) : (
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
          {courses.length === 0 && (
            <li className="rounded-xl border border-dashed p-12 text-center">
              <p className="text-sm text-muted-foreground">
                {courses.length === 0
                  ? totalCourses === 0
                    ? 'No courses match your search and filters.'
                    : 'No courses on this page.'
                  : 'No courses match your search and filters.'}
              </p>
              {hasFilters && (
                <Button
                  type="button"
                  variant="link"
                  className="mt-2"
                  onClick={clearFilters}
                >
                  Clear filters
                </Button>
              )}
            </li>
          )}
        </ul>
      )}
      {coursesQuery.isSuccess && (
        <div className="mt-8 grid gap-4 border-t pt-4 sm:grid-cols-[1fr_auto_1fr] sm:items-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Show</span>
            <Select
              value={String(pageSize)}
              onValueChange={(value) => {
                setPageSize(Number(value));
                setPageIndex(0);
              }}
            >
              <SelectTrigger
                aria-label="Rows per page"
                className="h-9 w-[5.5rem] bg-background"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {[9, 18, 27, 36].map((size) => (
                  <SelectItem key={size} value={String(size)}>
                    {size}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <span>per page</span>
          </div>

          <p className="text-center text-sm text-muted-foreground" aria-live="polite">
            Showing <span className="font-medium text-foreground">{firstItem}–{lastItem}</span>{' '}
            of <span className="font-medium text-foreground">{totalCourses}</span>
          </p>

          <Pagination className="mx-0 w-full justify-end">
            <PaginationContent>
              <PaginationItem>
                <PaginationLink
                  href="#"
                  size="icon"
                  aria-label="Go to first page"
                  aria-disabled={pageIndex === 0 || coursesQuery.isFetching}
                  tabIndex={pageIndex === 0 || coursesQuery.isFetching ? -1 : 0}
                  className={
                    pageIndex === 0 || coursesQuery.isFetching
                      ? 'pointer-events-none opacity-50'
                      : undefined
                  }
                  onClick={navigatePage(0)}
                >
                  <ChevronsLeft aria-hidden="true" className="size-4" />
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink
                  href="#"
                  size="icon"
                  aria-label="Go to previous page"
                  aria-disabled={pageIndex === 0 || coursesQuery.isFetching}
                  tabIndex={pageIndex === 0 || coursesQuery.isFetching ? -1 : 0}
                  className={
                    pageIndex === 0 || coursesQuery.isFetching
                      ? 'pointer-events-none opacity-50'
                      : undefined
                  }
                  onClick={navigatePage(pageIndex - 1)}
                >
                  <ChevronLeft aria-hidden="true" className="size-4" />
                </PaginationLink>
              </PaginationItem>
              {visiblePages.map((page) => (
                <PaginationItem key={page}>
                  <PaginationLink
                    href="#"
                    isActive={page === pageIndex}
                    aria-label={`Go to page ${page + 1}`}
                    aria-disabled={coursesQuery.isFetching}
                    tabIndex={coursesQuery.isFetching ? -1 : 0}
                    className={[
                      page === pageIndex
                        ? 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground'
                        : undefined,
                      coursesQuery.isFetching
                        ? 'pointer-events-none opacity-50'
                        : undefined,
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    onClick={navigatePage(page)}
                  >
                    {page + 1}
                  </PaginationLink>
                </PaginationItem>
              ))}
              <PaginationItem>
                <PaginationLink
                  href="#"
                  size="icon"
                  aria-label="Go to next page"
                  aria-disabled={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                  }
                  tabIndex={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                      ? -1
                      : 0
                  }
                  className={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                      ? 'pointer-events-none opacity-50'
                      : undefined
                  }
                  onClick={navigatePage(pageIndex + 1)}
                >
                  <ChevronRight aria-hidden="true" className="size-4" />
                </PaginationLink>
              </PaginationItem>
              <PaginationItem>
                <PaginationLink
                  href="#"
                  size="icon"
                  aria-label="Go to last page"
                  aria-disabled={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                  }
                  tabIndex={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                      ? -1
                      : 0
                  }
                  className={
                    pageIndex >= pageCount - 1 || coursesQuery.isFetching
                      ? 'pointer-events-none opacity-50'
                      : undefined
                  }
                  onClick={navigatePage(pageCount - 1)}
                >
                  <ChevronsRight aria-hidden="true" className="size-4" />
                </PaginationLink>
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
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
                <div className="space-y-2">
                  <Label htmlFor="course-instructor">Instructor</Label>
                  <Select
                    value={editing.instructorId || 'current-account'}
                    onValueChange={(value) =>
                      updateEditing({
                        instructorId:
                          value === 'current-account' ? '' : value,
                      })
                    }
                  >
                    <SelectTrigger id="course-instructor">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="current-account">
                        Current admin account
                      </SelectItem>
                      {instructorsQuery.data?.map((instructor) => (
                        <SelectItem key={instructor.id} value={instructor.id}>
                          {instructor.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {instructorsQuery.isError && (
                    <p role="alert" className="text-xs text-destructive">
                      Could not load instructors:{' '}
                      {instructorsQuery.error.message}
                    </p>
                  )}
                  {instructorsQuery.isPending && (
                    <p className="text-xs text-muted-foreground">
                      Loading instructor list…
                    </p>
                  )}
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
