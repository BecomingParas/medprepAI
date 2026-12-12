'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { ArrowLeft, Save, Eye, Loader2 } from 'lucide-react';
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
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { TiptapEditor } from '@/components/tiptap-editor';
import {
  adminLessonDetailOptions,
  updateLesson,
  type LessonInput,
} from '@/lib/courses';

export default function LessonEditorPage() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const courseId = params.courseId as string;
  const lessonId = params.lessonId as string;

  const { data: lesson, isLoading } = useQuery(adminLessonDetailOptions(lessonId));

  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [description, setDescription] = useState('');
  const [content, setContent] = useState('');
  const [type, setType] = useState<'VIDEO' | 'ARTICLE' | 'PDF' | 'QUIZ' | 'LIVE'>('ARTICLE');
  const [videoUrl, setVideoUrl] = useState('');
  const [duration, setDuration] = useState(0);
  const [isFreePreview, setIsFreePreview] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Load lesson data into form
  useEffect(() => {
    if (lesson) {
      setTitle(lesson.title);
      setSlug(lesson.slug);
      setDescription(lesson.description || '');
      setContent(lesson.content || '');
      setType(lesson.type as any);
      setVideoUrl(lesson.videoUrl || '');
      setDuration(lesson.duration);
      setIsFreePreview(lesson.isFreePreview);
    }
  }, [lesson]);

  // Track unsaved changes
  useEffect(() => {
    if (lesson) {
      const changed =
        title !== lesson.title ||
        slug !== lesson.slug ||
        description !== (lesson.description || '') ||
        content !== (lesson.content || '') ||
        type !== lesson.type ||
        videoUrl !== (lesson.videoUrl || '') ||
        duration !== lesson.duration ||
        isFreePreview !== lesson.isFreePreview;

      setHasUnsavedChanges(changed);
    }
  }, [lesson, title, slug, description, content, type, videoUrl, duration, isFreePreview]);

  const updateLessonMutation = useMutation({
    mutationFn: (input: LessonInput) => updateLesson(lessonId, input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'lessons', lessonId] });
      queryClient.invalidateQueries({ queryKey: ['admin', 'courses', courseId] });
      toast.success('Lesson saved successfully');
      setHasUnsavedChanges(false);
    },
    onError: (error: Error) => {
      toast.error(`Failed to save lesson: ${error.message}`);
    },
  });

  const handleSave = () => {
    if (!title.trim()) {
      toast.error('Title is required');
      return;
    }

    updateLessonMutation.mutate({
      title,
      slug: slug || undefined,
      description: description || undefined,
      content,
      type,
      videoUrl: videoUrl || undefined,
      duration,
      isFreePreview,
    });
  };

  // Auto-save every 30 seconds if there are changes
  useEffect(() => {
    if (hasUnsavedChanges) {
      const timer = setTimeout(() => {
        handleSave();
        toast.info('Auto-saved');
      }, 30000);

      return () => clearTimeout(timer);
    }
  }, [hasUnsavedChanges, title, slug, description, content, type, videoUrl, duration, isFreePreview]);

  // Warn before leaving with unsaved changes
  useEffect(() => {
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsavedChanges) {
        e.preventDefault();
        e.returnValue = '';
      }
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [hasUnsavedChanges]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center space-y-4">
          <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Loading lesson...</p>
        </div>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="container mx-auto py-8">
        <p className="text-destructive">Lesson not found</p>
        <Button
          variant="outline"
          onClick={() => router.push(`/admin/courses/${courseId}/builder`)}
          className="mt-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Course Builder
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Fixed Header */}
      <div className="sticky top-0 z-50 border-b bg-background">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => router.push(`/admin/courses/${courseId}/builder`)}
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
            <div className="min-w-0">
              <h1 className="font-semibold truncate">Edit Lesson</h1>
              <p className="text-sm text-muted-foreground truncate">
                {lesson.module.course.title} → {lesson.module.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {hasUnsavedChanges && (
              <Badge variant="outline" className="hidden sm:flex">
                Unsaved Changes
              </Badge>
            )}
            <Button
              onClick={handleSave}
              disabled={updateLessonMutation.isPending || !hasUnsavedChanges}
              size="sm"
            >
              {updateLessonMutation.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  Save
                </>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Editor Content */}
      <div className="container mx-auto py-6 max-w-5xl">
        <div className="space-y-6">
          {/* Basic Info Card */}
          <div className="bg-card border rounded-lg p-6 space-y-4">
            <h2 className="text-lg font-semibold">Lesson Information</h2>

            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="title">Title *</Label>
                <Input
                  id="title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Introduction to Alkanes"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="slug">Slug</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="Auto-generated from title"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the lesson"
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label htmlFor="type">Lesson Type</Label>
                <Select value={type} onValueChange={(val: any) => setType(val)}>
                  <SelectTrigger id="type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="ARTICLE">Article</SelectItem>
                    <SelectItem value="VIDEO">Video</SelectItem>
                    <SelectItem value="PDF">PDF</SelectItem>
                    <SelectItem value="QUIZ">Quiz</SelectItem>
                    <SelectItem value="LIVE">Live Session</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value) || 0)}
                  min={0}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="free-preview">Free Preview</Label>
                <Select
                  value={isFreePreview ? 'yes' : 'no'}
                  onValueChange={(val) => setIsFreePreview(val === 'yes')}
                >
                  <SelectTrigger id="free-preview">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="no">No</SelectItem>
                    <SelectItem value="yes">Yes</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {type === 'VIDEO' && (
              <div className="space-y-2">
                <Label htmlFor="video-url">Video URL</Label>
                <Input
                  id="video-url"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://youtube.com/watch?v=..."
                />
              </div>
            )}
          </div>

          <Separator />

          {/* Content Editor */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Lesson Content</h2>
              <p className="text-sm text-muted-foreground">
                Use the toolbar to format your content
              </p>
            </div>

            <TiptapEditor
              content={content}
              onChange={setContent}
              placeholder="Write your lesson content here... Use headings, lists, code blocks, and images to create engaging educational content."
            />
          </div>

          {/* Save Reminder */}
          <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 Your changes are auto-saved every 30 seconds
            </p>
            <Button onClick={handleSave} disabled={!hasUnsavedChanges} size="sm">
              Save Now
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
