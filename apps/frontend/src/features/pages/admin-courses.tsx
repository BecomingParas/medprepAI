'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { BookOpen, Pencil, Plus, Trash2 } from 'lucide-react';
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
  adminCatalogProgramsOptions,
  deleteCatalogProgram,
  saveCatalogProgram,
  type CatalogProgram,
  type CatalogProgramCategory,
  type CatalogProgramInput,
} from '@/lib/catalog';

const categoryLabels: Record<CatalogProgramCategory, string> = {
  MEDICAL: 'Medical',
  PARAMEDICAL: 'Paramedical',
  APPLIED_SCIENCE_TECHNOLOGY: 'Applied Science & Technology',
};

const newProgram = (): CatalogProgramInput => ({
  name: '',
  slug: '',
  description: '',
  category: 'MEDICAL',
  image: '',
  position: 0,
  isPublished: false,
});

function toInput(program: CatalogProgram): CatalogProgramInput {
  return { ...program };
}

function slugFromName(name: string) {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export default function AdminCourses() {
  const queryClient = useQueryClient();
  const programsQuery = useQuery(adminCatalogProgramsOptions());
  const [editing, setEditing] = useState<CatalogProgramInput | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(9);
  const programs = programsQuery.data ?? [];
  const pageCount = Math.ceil(programs.length / pageSize);
  const currentPage = Math.min(pageIndex, Math.max(pageCount - 1, 0));
  const visiblePrograms = programs.slice(
    currentPage * pageSize,
    (currentPage + 1) * pageSize,
  );

  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ['admin', 'catalog-programs'] }),
      queryClient.invalidateQueries({ queryKey: ['catalog-programs'] }),
      queryClient.invalidateQueries({ queryKey: ['catalog-program'] }),
    ]);
  };
  const onError = (error: Error) => toast.error(error.message);

  const saveMutation = useMutation({
    mutationFn: saveCatalogProgram,
    onSuccess: async () => {
      toast.success('Catalog program saved.');
      setEditing(null);
      await refresh();
    },
    onError,
  });
  const deleteMutation = useMutation({
    mutationFn: deleteCatalogProgram,
    onSuccess: async () => {
      toast.success('Catalog program deleted.');
      await refresh();
    },
    onError,
  });

  function updateEditing(update: Partial<CatalogProgramInput>) {
    setEditing((current) => (current ? { ...current, ...update } : current));
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-5 py-10 md:px-8">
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
            Content management
          </p>
          <h1 className="mt-2 font-display text-3xl font-extrabold">
            Program catalog
          </h1>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">
            Create and maintain entrance-program listings. Published programs
            appear in the student dashboard catalog.
          </p>
        </div>
        <Button onClick={() => setEditing(newProgram())}>
          <Plus aria-hidden="true" className="size-4" />
          Add program
        </Button>
      </div>

      {programsQuery.isPending && (
        <p className="mt-8 text-sm text-muted-foreground">Loading programs…</p>
      )}
      {programsQuery.isError && (
        <p role="alert" className="mt-8 text-sm text-destructive">
          Could not load programs: {programsQuery.error.message}
        </p>
      )}
      {programsQuery.isSuccess && (
        <ul className="mt-8 space-y-3">
          {visiblePrograms.map((program) => (
            <li
              key={program.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border bg-card p-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="font-semibold">{program.name}</h2>
                  <Badge variant={program.isPublished ? 'default' : 'outline'}>
                    {program.isPublished ? 'Published' : 'Draft'}
                  </Badge>
                  <Badge variant="secondary">
                    {categoryLabels[program.category]}
                  </Badge>
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {program.description}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  /{program.slug} · Position {program.position}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  aria-label={`Edit ${program.name}`}
                  onClick={() => setEditing(toInput(program))}
                >
                  <Pencil aria-hidden="true" className="size-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Delete ${program.name}`}
                    >
                      <Trash2
                        aria-hidden="true"
                        className="size-4 text-destructive"
                      />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete this program?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This removes “{program.name}” from the catalog. This
                        action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction
                        disabled={deleteMutation.isPending}
                        onClick={() => deleteMutation.mutate(program.id)}
                      >
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </li>
          ))}
          {programs.length === 0 && (
            <li className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">
              No programs yet. Add the first catalog entry.
            </li>
          )}
        </ul>
      )}
      {programsQuery.isSuccess && (
        <div className="mt-8">
          <AdminPagination
            pageIndex={pageIndex}
            pageSize={pageSize}
            totalCount={programs.length}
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
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle>
              {editing?.id ? 'Edit program' : 'Add program'}
            </DialogTitle>
            <DialogDescription>
              Draft entries stay hidden from students until published.
            </DialogDescription>
          </DialogHeader>
          {editing && (
            <form
              className="space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                saveMutation.mutate(editing);
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="program-name">Program name</Label>
                  <Input
                    id="program-name"
                    value={editing.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      setEditing((current) =>
                        current
                          ? {
                              ...current,
                              name,
                              slug:
                                current.slug === slugFromName(current.name)
                                  ? slugFromName(name)
                                  : current.slug,
                            }
                          : current,
                      );
                    }}
                    required
                    maxLength={160}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="program-slug">URL slug</Label>
                  <Input
                    id="program-slug"
                    value={editing.slug}
                    onChange={(event) =>
                      updateEditing({ slug: event.target.value })
                    }
                    pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*"
                    required
                    maxLength={180}
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="program-description">Description</Label>
                <Textarea
                  id="program-description"
                  value={editing.description}
                  onChange={(event) =>
                    updateEditing({ description: event.target.value })
                  }
                  required
                  rows={3}
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label htmlFor="program-category">Category</Label>
                  <Select
                    value={editing.category}
                    onValueChange={(category) =>
                      updateEditing({
                        category: category as CatalogProgramCategory,
                      })
                    }
                  >
                    <SelectTrigger id="program-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(categoryLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="program-position">Display order</Label>
                  <Input
                    id="program-position"
                    type="number"
                    min={0}
                    step={1}
                    value={editing.position}
                    onChange={(event) =>
                      updateEditing({
                        position: Number(event.target.value),
                      })
                    }
                    required
                  />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="program-image">Image URL</Label>
                <Input
                  id="program-image"
                  type="url"
                  value={editing.image}
                  onChange={(event) =>
                    updateEditing({ image: event.target.value })
                  }
                  required
                />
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
                Publish this program to students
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
                  {saveMutation.isPending ? 'Saving…' : 'Save program'}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
