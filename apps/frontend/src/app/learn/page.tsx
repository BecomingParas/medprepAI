'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { ArrowRight, BookOpen, Award, Search } from 'lucide-react';
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  publishedCoursesOptions,
  type Course,
  type CourseLevel,
} from '@/lib/courses';
import { mecLearningSyllabusOptions } from '@/lib/learning';
import {
  getLearningSubjectPath,
  getLearningTopicPath,
  getLearningUnitPath,
  type LearningSection,
  type LearningSyllabusSubject,
  type LearningTopic,
} from '@/features/learning/data/syllabus';

type CurriculumSearchResult = {
  subject: LearningSyllabusSubject;
  unit: LearningSection;
  topic?: LearningTopic;
};

const levelLabels: Record<CourseLevel, string> = {
  BEGINNER: 'Beginner',
  INTERMEDIATE: 'Intermediate',
  ADVANCED: 'Advanced',
};

const levelColors: Record<CourseLevel, 'default' | 'secondary' | 'destructive'> = {
  BEGINNER: 'default',
  INTERMEDIATE: 'secondary',
  ADVANCED: 'destructive',
};

export default function LearnCatalogPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [curriculumSearch, setCurriculumSearch] = useState('');

  const {
    data: courses = [],
    isLoading,
    isError,
    error,
  } = useQuery(publishedCoursesOptions());
  const syllabusQuery = useQuery(mecLearningSyllabusOptions());
  const learningSyllabus = syllabusQuery.data ?? [];

  // Filter courses
  const filteredCourses = courses.filter((course) => {
    const matchesSearch =
      searchQuery === '' ||
      course.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      course.description?.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesLevel = levelFilter === 'all' || course.level === levelFilter;

    return matchesSearch && matchesLevel;
  });

  const featuredCourses = filteredCourses.filter((c) => c.isFeatured);
  const regularCourses = filteredCourses.filter((c) => !c.isFeatured);
  const normalizedCurriculumSearch = curriculumSearch.trim().toLowerCase();
  const matchingSubjects = learningSyllabus.filter((subject) => {
    if (!normalizedCurriculumSearch) return true;
    return (
      subject.name.toLowerCase().includes(normalizedCurriculumSearch) ||
      subject.sections.some(
        (unit) =>
          unit.name.toLowerCase().includes(normalizedCurriculumSearch) ||
          unit.topics.some((topic) =>
            topic.name.toLowerCase().includes(normalizedCurriculumSearch),
          ),
      )
    );
  });
  const curriculumResults: CurriculumSearchResult[] =
    normalizedCurriculumSearch
      ? learningSyllabus.flatMap((subject) =>
          subject.sections.flatMap((unit) => {
            const subjectMatches = subject.name
              .toLowerCase()
              .includes(normalizedCurriculumSearch);
            const unitMatches = unit.name
              .toLowerCase()
              .includes(normalizedCurriculumSearch);
            const matchingTopics = unit.topics.filter((topic) =>
              topic.name.toLowerCase().includes(normalizedCurriculumSearch),
            );
            if (matchingTopics.length > 0) {
              return matchingTopics.map((topic) => ({
                subject,
                unit,
                topic,
              }));
            }
            return subjectMatches || unitMatches ? [{ subject, unit }] : [];
          }),
        )
      : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              MEC 2026 Learning Portal
            </h1>
            <p className="text-lg text-muted-foreground">
              Browse the Physics, Chemistry, Zoology and Botany syllabus, see
              question weights, and open lesson material where it is available.
            </p>
            
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-3 max-w-2xl mx-auto mt-8">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search courses..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
              <Select value={levelFilter} onValueChange={setLevelFilter}>
                <SelectTrigger className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All Levels" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Levels</SelectItem>
                  <SelectItem value="BEGINNER">Beginner</SelectItem>
                  <SelectItem value="INTERMEDIATE">Intermediate</SelectItem>
                  <SelectItem value="ADVANCED">Advanced</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </div>

      <section
        aria-labelledby="mec-curriculum-heading"
        className="container mx-auto max-w-7xl px-4 py-10 md:px-8"
      >
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-widest text-primary">
              MEC bachelor-level common entrance examination
            </p>
            <h2 id="mec-curriculum-heading" className="mt-2 text-2xl font-bold">
              Explore the Group I curriculum
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Courses provide learning materials. This curriculum view shows
              official exam units and their question distribution.
            </p>
          </div>
          <div className="relative w-full md:max-w-sm">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              value={curriculumSearch}
              onChange={(event) => setCurriculumSearch(event.target.value)}
              placeholder="Search subjects, units or topics"
              aria-label="Search MEC curriculum"
              className="pl-10"
            />
          </div>
        </div>

        {syllabusQuery.isPending ? (
          <p className="mt-6 animate-pulse text-sm text-muted-foreground">
            Loading MEC curriculum…
          </p>
        ) : syllabusQuery.isError ? (
          <p role="alert" className="mt-6 text-sm text-destructive">
            Could not load the MEC curriculum: {syllabusQuery.error.message}
          </p>
        ) : curriculumSearch.trim() ? (
          <div className="mt-6">
            <p className="mb-3 text-sm font-semibold">
              {curriculumResults.length} curriculum result
              {curriculumResults.length === 1 ? '' : 's'}
            </p>
            {curriculumResults.length > 0 ? (
              <ul className="grid gap-3 md:grid-cols-2">
                {curriculumResults.map((result) => {
                  const href = result.topic
                    ? getLearningTopicPath(result.topic)
                    : getLearningUnitPath(result.subject, result.unit);
                  const title = result.topic?.name ?? result.unit.name;
                  return (
                    <li key={`${result.subject.slug}-${result.unit.slug}-${title}`}>
                      <Link
                        href={href}
                        className="flex min-h-14 items-center justify-between gap-4 rounded-lg border bg-card px-4 py-3 hover:border-primary/50"
                      >
                        <span>
                          <span className="block text-xs text-muted-foreground">
                            {result.subject.name} · {result.unit.name}
                          </span>
                          <span className="mt-1 block text-sm font-semibold">
                            {title}
                          </span>
                        </span>
                        <ArrowRight
                          aria-hidden="true"
                          className="size-4 shrink-0 text-primary"
                        />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="rounded-lg border border-dashed p-5 text-sm text-muted-foreground">
                No subject, unit or available lesson topic matches that search.
              </p>
            )}
          </div>
        ) : (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {matchingSubjects.map((subject) => (
              <Link
                key={subject.id}
                href={getLearningSubjectPath(subject)}
                className="rounded-xl border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-muted/20"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold">{subject.name}</h3>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {subject.sections.length} units · {subject.questions}{' '}
                      questions
                    </p>
                  </div>
                  <BookOpen
                    aria-hidden="true"
                    className="size-5 shrink-0 text-primary"
                  />
                </div>
                <ul className="mt-4 space-y-1.5 border-t pt-3">
                  {subject.sections.slice(0, 3).map((unit) => (
                    <li
                      key={unit.id}
                      className="flex justify-between gap-2 text-xs text-muted-foreground"
                    >
                      <span>{unit.name}</span>
                      <span className="shrink-0">{unit.questions ?? '—'} Q</span>
                    </li>
                  ))}
                </ul>
                <span className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-primary">
                  Browse subject
                  <ArrowRight aria-hidden="true" className="size-4" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>

      {/* Courses Section */}
      <div className="container mx-auto px-4 py-12">
        {isLoading ? (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <Card key={i} className="overflow-hidden">
                <div className="h-48 bg-muted animate-pulse" />
                <CardHeader>
                  <div className="h-6 bg-muted animate-pulse rounded" />
                  <div className="h-4 bg-muted animate-pulse rounded w-2/3 mt-2" />
                </CardHeader>
              </Card>
            ))}
          </div>
        ) : isError ? (
          <div role="alert" className="py-12 text-center text-destructive">
            Could not load published courses: {error.message}
          </div>
        ) : filteredCourses.length === 0 ? (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No courses found</h3>
            <p className="text-muted-foreground">
              {searchQuery || levelFilter !== 'all'
                ? 'Try adjusting your filters'
                : 'Check back soon for new courses!'}
            </p>
          </div>
        ) : (
          <div className="space-y-12">
            {/* Featured Courses */}
            {featuredCourses.length > 0 && (
              <section>
                <div className="flex items-center gap-2 mb-6">
                  <Award className="h-5 w-5 text-primary" />
                  <h2 className="text-2xl font-bold">Featured Courses</h2>
                </div>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {featuredCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </section>
            )}

            {/* All Courses */}
            {regularCourses.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold mb-6">
                  {featuredCourses.length > 0 ? 'More Courses' : 'All Courses'}
                </h2>
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {regularCourses.map((course) => (
                    <CourseCard key={course.id} course={course} />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/learn/${encodeURIComponent(course.slug)}`}>
      <Card className="h-full overflow-hidden hover:shadow-lg transition-shadow cursor-pointer group">
        {/* Thumbnail */}
        <div className="relative h-48 bg-gradient-to-br from-primary/20 to-primary/5 overflow-hidden">
          {course.thumbnail ? (
            <img
              src={course.thumbnail}
              alt={course.title}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              <BookOpen className="h-16 w-16 text-primary/40" />
            </div>
          )}
          {course.isFeatured && (
            <Badge className="absolute top-3 right-3 bg-primary/90 backdrop-blur">
              Featured
            </Badge>
          )}
        </div>

        <CardHeader>
          <div className="flex items-start justify-between gap-2 mb-2">
            <CardTitle className="line-clamp-2 group-hover:text-primary transition-colors">
              {course.title}
            </CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={levelColors[course.level]}>
              {levelLabels[course.level]}
            </Badge>
            {course.price === 0 && (
              <Badge variant="secondary">Free</Badge>
            )}
          </div>
        </CardHeader>

        <CardContent>
          {course.description && (
            <CardDescription className="line-clamp-3">
              {course.description}
            </CardDescription>
          )}
        </CardContent>

        <CardFooter className="border-t pt-4 flex items-center justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            {course._count?.modules !== undefined && (
              <div className="flex items-center gap-1">
                <BookOpen className="h-4 w-4" />
                <span>{course._count.modules} modules</span>
              </div>
            )}
          </div>
          {course.instructor && (
            <div className="flex items-center gap-1.5">
              {course.instructor.image ? (
                <img
                  src={course.instructor.image}
                  alt={course.instructor.name}
                  className="h-5 w-5 rounded-full"
                />
              ) : (
                <div className="h-5 w-5 rounded-full bg-primary/20 flex items-center justify-center text-xs font-medium">
                  {course.instructor.name[0]}
                </div>
              )}
              <span className="text-xs">{course.instructor.name}</span>
            </div>
          )}
        </CardFooter>
      </Card>
    </Link>
  );
}
