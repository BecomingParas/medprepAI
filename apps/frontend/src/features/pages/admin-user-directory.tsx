'use client';

import Link from 'next/link';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, ChevronRight, Search, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { adminUsersOptions, type AdminUserRole } from '@/lib/admin';

const pageSize = 20;

function formatDate(value: string) {
  return new Intl.DateTimeFormat('en-NP', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

export default function AdminUserDirectory({
  role,
}: {
  role: AdminUserRole;
}) {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const usersQuery = useQuery(
    adminUsersOptions(role, search, pageSize, page * pageSize),
  );
  const users = usersQuery.data?.users ?? [];
  const total = usersQuery.data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const isStudents = role === 'student';
  const title = isStudents ? 'Students' : 'Teachers';

  return (
    <div className="mx-auto w-full max-w-6xl px-5 py-10 md:px-8">
      <header>
        <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-primary">
          <Users aria-hidden="true" className="size-3.5" />
          User management
        </p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">{title}</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
          Search registered {isStudents ? 'learners' : 'instructors'} and review
          their learning activity.
        </p>
      </header>

      <nav aria-label="User type" className="mt-6 flex gap-2">
        <Link
          href="/admin/students"
          aria-current={isStudents ? 'page' : undefined}
          className={`rounded-md border px-3 py-2 text-sm ${
            isStudents
              ? 'border-primary/20 bg-primary/10 font-medium text-primary'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          Students
        </Link>
        <Link
          href="/admin/teachers"
          aria-current={!isStudents ? 'page' : undefined}
          className={`rounded-md border px-3 py-2 text-sm ${
            !isStudents
              ? 'border-primary/20 bg-primary/10 font-medium text-primary'
              : 'text-muted-foreground hover:bg-muted'
          }`}
        >
          Teachers
        </Link>
      </nav>

      <section
        aria-labelledby="user-directory-heading"
        className="mt-6 rounded-xl border bg-card"
      >
        <div className="flex flex-col gap-3 border-b p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 id="user-directory-heading" className="font-semibold">
              {title} directory
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              {usersQuery.isSuccess
                ? `${total.toLocaleString()} records`
                : 'Search by name or email'}
            </p>
          </div>
          <label className="relative block w-full sm:max-w-sm">
            <Search
              aria-hidden="true"
              className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
            />
            <input
              aria-label={`Search ${title.toLowerCase()}`}
              autoComplete="off"
              className="h-10 w-full rounded-md border bg-background pl-9 pr-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
              placeholder="Search name or email"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(0);
              }}
            />
          </label>
        </div>

        {usersQuery.isError && (
          <p role="alert" className="p-5 text-sm text-destructive">
            Could not load {title.toLowerCase()}: {usersQuery.error.message}
          </p>
        )}

        {usersQuery.isPending ? (
          <div
            className="p-5 text-sm text-muted-foreground"
            aria-label={`Loading ${title.toLowerCase()}`}
          >
            Loading {title.toLowerCase()}…
          </div>
        ) : usersQuery.isSuccess && users.length === 0 ? (
          <div className="p-10 text-center">
            <p className="font-medium">No {title.toLowerCase()} found</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Try a different name or email search.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="bg-muted/40 text-xs uppercase text-muted-foreground">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Name
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Email
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    Joined
                  </th>
                  <th scope="col" className="px-4 py-3 font-medium">
                    {isStudents ? 'Enrollments' : 'Courses'}
                  </th>
                  {isStudents && (
                    <th scope="col" className="px-4 py-3 font-medium">
                      Attempts
                    </th>
                  )}
                </tr>
              </thead>
              <tbody className="divide-y">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/20">
                    <td className="px-4 py-3 font-medium">{user.name}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {user.email}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {formatDate(user.createdAt)}
                    </td>
                    <td className="px-4 py-3">
                      {isStudents ? user.enrollmentCount : user.courseCount}
                    </td>
                    {isStudents && (
                      <td className="px-4 py-3">{user.attemptCount}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <div className="flex items-center justify-between border-t px-4 py-3">
          <p className="text-xs text-muted-foreground">
            Page {page + 1} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0 || usersQuery.isFetching}
              onClick={() => setPage((current) => Math.max(0, current - 1))}
            >
              <ChevronLeft aria-hidden="true" />
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page + 1 >= pageCount || usersQuery.isFetching}
              onClick={() =>
                setPage((current) => Math.min(pageCount - 1, current + 1))
              }
            >
              Next
              <ChevronRight aria-hidden="true" />
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
