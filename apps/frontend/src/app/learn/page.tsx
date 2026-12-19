'use client';

import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { BookOpen, Award, Search } from 'lucide-react';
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

  const {
    data: courses = [],
    isLoading,
    isError,
    error,
  } = useQuery(publishedCoursesOptions());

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

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="border-b bg-gradient-to-b from-muted/50 to-background">
        <div className="container mx-auto px-4 py-12 md:py-20">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Theory Courses & Learning Materials
            </h1>
            <p className="text-lg text-muted-foreground">
              Master Physics, Chemistry, and Biology with comprehensive theory lessons for MBBS entrance preparation.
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
