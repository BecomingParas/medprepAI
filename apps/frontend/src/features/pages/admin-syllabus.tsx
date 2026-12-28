'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { FileText, ImagePlus, Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AdminPagination } from '@/components/ui/admin-pagination';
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
  adminEntranceSyllabusGroupsOptions,
  deleteEntranceSyllabusGroup,
  saveEntranceSyllabusGroup,
  type EntranceSyllabusGroup,
  type EntranceSyllabusGroupInput,
  type SyllabusSubject,
  type SyllabusTopic,
  type SyllabusColor,
} from '@/lib/catalog';

const syllabusColors: SyllabusColor[] = [
  'blue',
  'green',
  'violet',
  'amber',
  'rose',
  'slate',
];

function isSyllabusColor(color: string): color is SyllabusColor {
  return syllabusColors.some((value) => value === color);
}

function newGroup(groupNumber: number): EntranceSyllabusGroupInput {
  return {
    groupNumber,
    title: `Group ${groupNumber}`,
    programs: '',
    description: '',
    image: '',
    subjects: [
      {
        name: '',
        questions: 0,
        color: 'blue',
        topics: [{ name: '', questions: null, coverage: '' }],
      },
    ],
    position: groupNumber - 1,
    isPublished: false,
  };
}

function toInput(group: EntranceSyllabusGroup): EntranceSyllabusGroupInput {
  return { ...group };
}

function newSubject(): SyllabusSubject {
  return {
    name: '',
    questions: 0,
    color: 'blue',
    topics: [{ name: '', questions: null, coverage: '' }],
  };
}

function newTopic(): SyllabusTopic {
  return { name: '', questions: null, coverage: '' };
}

export default function AdminSyllabus() {
  const queryClient = useQueryClient();
  const groupsQuery = useQuery(adminEntranceSyllabusGroupsOptions());
  const [editing, setEditing] = useState<EntranceSyllabusGroupInput | null>(
    null,
  );
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(9);
  const groups = groupsQuery.data ?? [];
  const pageCount = Math.max(1, Math.ceil(groups.length / pageSize));
  const currentPage = Math.min(pageIndex, pageCount - 1);
  const visibleGroups = groups.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ['admin', 'entrance-syllabus-groups'],
      }),
      queryClient.invalidateQueries({
        queryKey: ['entrance-syllabus-groups'],
      }),
    ]);
  };
  const onError = (error: Error) => toast.error(error.message);

  const saveMutation = useMutation({
    mutationFn: saveEntranceSyllabusGroup,
    onSuccess: async () => {
      toast.success('Syllabus group saved.');
      setEditing(null);
      await refresh();
    },
    onError,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteEntranceSyllabusGroup,
    onSuccess: async () => {
      toast.success('Syllabus group deleted.');
      await refresh();
    },
    onError,
  });

  function updateEditing(update: Partial<EntranceSyllabusGroupInput>) {
    setEditing((current) => (current ? { ...current, ...update } : current));
  }

  function updateSubject(index: number, update: Partial<SyllabusSubject>) {
    setEditing((current) =>
      current
        ? {
            ...current,
            subjects: current.subjects.map((subject, subjectIndex) =>
              subjectIndex === index ? { ...subject, ...update } : subject,
            ),
          }
        : current,
    );
  }

  function updateTopic(
    subjectIndex: number,
    topicIndex: number,
    update: Partial<SyllabusTopic>,
  ) {
    setEditing((current) =>
      current
        ? {
            ...current,
            subjects: current.subjects.map((subject, index) =>
              index === subjectIndex
                ? {
                    ...subject,
                    topics: subject.topics.map((topic, index) =>
                      index === topicIndex ? { ...topic, ...update } : topic,
                    ),
                  }
                : subject,
            ),
          }
        : current,
    );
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
            <FileText aria-hidden="true" className="size-3.5" />
            Content management
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">
            Entrance syllabus
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
            Manage MEC groups, program mappings, subject weightage and syllabus
            topics. Only published groups are visible to students.
          </p>
        </div>
        <Button
          disabled={
            groupsQuery.isPending ||
            groupsQuery.isError ||
            (groupsQuery.isSuccess && groupsQuery.data.length >= 20)
          }
          onClick={() => {
            const usedGroupNumbers = new Set(
              (groupsQuery.data ?? []).map((group) => group.groupNumber),
            );
            const nextGroupNumber = Array.from(
              { length: 20 },
              (_, index) => index + 1,
            ).find((number) => !usedGroupNumbers.has(number));
            if (nextGroupNumber !== undefined) {
              setEditing(newGroup(nextGroupNumber));
            }
          }}
        >
          <Plus aria-hidden="true" className="size-4" />
          Add group
        </Button>
      </div>

      {groupsQuery.isPending && (
        <p className="mt-8 text-sm text-muted-foreground">
          Loading syllabus groups…
        </p>
      )}
      {groupsQuery.isError && (
        <p role="alert" className="mt-8 text-sm text-destructive">
          Could not load syllabus groups: {groupsQuery.error.message}
        </p>
      )}
      {groupsQuery.isSuccess && (
        <ul className="mt-8 space-y-3">
          {visibleGroups.map((group) => (
            <li
              key={group.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">
                    Group {group.groupNumber}: {group.title}
                  </h2>
                  <Badge variant={group.isPublished ? 'default' : 'outline'}>
                    {group.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <Badge variant="secondary">
                    {group.subjects.length} subjects
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {group.programs}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
                  {group.description}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Edit syllabus group ${group.groupNumber}`}
                  onClick={() => setEditing(toInput(group))}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Delete syllabus group ${group.groupNumber}`}
                    >
                      <Trash2
                        aria-hidden="true"
                        className="size-4 text-destructive"
                      />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Delete this syllabus group?
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        Group {group.groupNumber} will be removed from the
                        student syllabus. This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(group.id)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
          {groups.length === 0 && (
            <li className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
              No syllabus groups yet. Add the first group.
            </li>
          )}
        </ul>
      )}
      {groupsQuery.isSuccess && (
        <div className="mt-8">
          <AdminPagination
            pageIndex={pageIndex}
            pageSize={pageSize}
            totalCount={groups.length}
            onPageChange={setPageIndex}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[9, 18, 27, 36]}
          />
        </div>
      )}

      <Dialog
        open={editing !== null}
        onOpenChange={(open) => !open && setEditing(null)}
      >
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-4xl">
          <DialogHeader>
            <DialogTitle>
              {editing?.id ? 'Edit syllabus group' : 'Add syllabus group'}
            </DialogTitle>
            <DialogDescription>
              Edit nested subjects and topics here. Publishing makes the whole
              group visible in the student dashboard.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form
              className="space-y-5"
              onSubmit={(event) => {
                event.preventDefault();
                saveMutation.mutate(editing);
              }}
            >
              <div className="grid gap-4 sm:grid-cols-3">
                <div className="space-y-1.5">
                  <Label htmlFor="syllabus-group-number">Group number</Label>
                  <Input
                    id="syllabus-group-number"
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={editing.groupNumber}
                    onChange={(event) =>
                      updateEditing({
                        groupNumber: Number(event.target.value),
                      })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="syllabus-group-title">Title</Label>
                  <Input
                    id="syllabus-group-title"
                    value={editing.title}
                    onChange={(event) =>
                      updateEditing({ title: event.target.value })
                    }
                    required
                    maxLength={120}
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="syllabus-position">Display order</Label>
                  <Input
                    id="syllabus-position"
                    type="number"
                    min={0}
                    step={1}
                    value={editing.position}
                    onChange={(event) =>
                      updateEditing({ position: Number(event.target.value) })
                    }
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="syllabus-programs">Programs</Label>
                  <Input
                    id="syllabus-programs"
                    value={editing.programs}
                    onChange={(event) =>
                      updateEditing({ programs: event.target.value })
                    }
                    required
                  />
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="syllabus-description">Card description</Label>
                  <Textarea
                    id="syllabus-description"
                    value={editing.description}
                    onChange={(event) =>
                      updateEditing({ description: event.target.value })
                    }
                    required
                    rows={3}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="syllabus-image">Card image URL</Label>
                  <Input
                    id="syllabus-image"
                    type="url"
                    value={editing.image}
                    onChange={(event) =>
                      updateEditing({ image: event.target.value })
                    }
                    required
                  />
                  <p className="flex items-center gap-1 text-xs text-muted-foreground">
                    <ImagePlus aria-hidden="true" className="size-3.5" />
                    Use a public image URL.
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-semibold">Subjects and topics</h3>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      updateEditing({
                        subjects: [...editing.subjects, newSubject()],
                      })
                    }
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Add subject
                  </Button>
                </div>
                {editing.subjects.map((subject, subjectIndex) => (
                  <section
                    key={subjectIndex}
                    className="space-y-4 rounded-xl border p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="font-medium">
                        Subject {subjectIndex + 1}
                      </h4>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={editing.subjects.length <= 1}
                        onClick={() =>
                          updateEditing({
                            subjects: editing.subjects.filter(
                              (_, index) => index !== subjectIndex,
                            ),
                          })
                        }
                      >
                        Remove subject
                      </Button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-3">
                      <div className="space-y-1.5">
                        <Label htmlFor={`subject-name-${subjectIndex}`}>
                          Name
                        </Label>
                        <Input
                          id={`subject-name-${subjectIndex}`}
                          value={subject.name}
                          onChange={(event) =>
                            updateSubject(subjectIndex, {
                              name: event.target.value,
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`subject-questions-${subjectIndex}`}>
                          Questions
                        </Label>
                        <Input
                          id={`subject-questions-${subjectIndex}`}
                          type="number"
                          min={0}
                          step={1}
                          value={subject.questions}
                          onChange={(event) =>
                            updateSubject(subjectIndex, {
                              questions: Number(event.target.value),
                            })
                          }
                          required
                        />
                      </div>
                      <div className="space-y-1.5">
                        <Label htmlFor={`subject-color-${subjectIndex}`}>
                          Color
                        </Label>
                        <Select
                          value={subject.color}
                          onValueChange={(color) => {
                            if (isSyllabusColor(color)) {
                              updateSubject(subjectIndex, { color });
                            }
                          }}
                        >
                          <SelectTrigger id={`subject-color-${subjectIndex}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {syllabusColors.map((color) => (
                              <SelectItem key={color} value={color}>
                                {color}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className="space-y-3 border-t pt-4">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-medium">Topics</p>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            updateSubject(subjectIndex, {
                              topics: [...subject.topics, newTopic()],
                            })
                          }
                        >
                          <Plus aria-hidden="true" className="size-4" />
                          Add topic
                        </Button>
                      </div>
                      {subject.topics.map((topic, topicIndex) => (
                        <div
                          key={topicIndex}
                          className="grid gap-3 rounded-lg bg-muted/40 p-3 sm:grid-cols-[minmax(0,1fr)_8rem_auto]"
                        >
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`topic-name-${subjectIndex}-${topicIndex}`}
                            >
                              Topic name
                            </Label>
                            <Input
                              id={`topic-name-${subjectIndex}-${topicIndex}`}
                              value={topic.name}
                              onChange={(event) =>
                                updateTopic(subjectIndex, topicIndex, {
                                  name: event.target.value,
                                })
                              }
                              required
                            />
                          </div>
                          <div className="space-y-1.5">
                            <Label
                              htmlFor={`topic-questions-${subjectIndex}-${topicIndex}`}
                            >
                              Questions
                            </Label>
                            <Input
                              id={`topic-questions-${subjectIndex}-${topicIndex}`}
                              type="number"
                              min={0}
                              step={1}
                              value={topic.questions ?? ''}
                              onChange={(event) =>
                                updateTopic(subjectIndex, topicIndex, {
                                  questions:
                                    event.target.value === ''
                                      ? null
                                      : Number(event.target.value),
                                })
                              }
                            />
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            disabled={subject.topics.length <= 1}
                            onClick={() =>
                              updateSubject(subjectIndex, {
                                topics: subject.topics.filter(
                                  (_, index) => index !== topicIndex,
                                ),
                              })
                            }
                          >
                            Remove
                          </Button>
                          <div className="space-y-1.5 sm:col-span-3">
                            <Label
                              htmlFor={`topic-coverage-${subjectIndex}-${topicIndex}`}
                            >
                              Coverage
                            </Label>
                            <Textarea
                              id={`topic-coverage-${subjectIndex}-${topicIndex}`}
                              value={topic.coverage}
                              onChange={(event) =>
                                updateTopic(subjectIndex, topicIndex, {
                                  coverage: event.target.value,
                                })
                              }
                              required
                              rows={2}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                ))}
              </div>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={editing.isPublished}
                  onChange={(event) =>
                    updateEditing({ isPublished: event.target.checked })
                  }
                  className="size-4 accent-primary"
                />
                Publish this syllabus group to students
              </label>
              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={saveMutation.isPending}>
                  {saveMutation.isPending ? 'Saving…' : 'Save syllabus'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
