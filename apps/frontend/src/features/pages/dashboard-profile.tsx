'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { useSuspenseQuery } from '@tanstack/react-query';
import { ArrowLeft, CheckCircle2, CircleUserRound, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { PageHeading } from '@/components/StudyUI';
import { useAuth } from '@/hooks/useAuth';
import { authClient } from '@/lib/auth-client';
import { learningOptions } from '@/lib/learning';

export default function DashboardProfile() {
  const { user } = useAuth();
  const { data } = useSuspenseQuery(learningOptions());
  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const updatedName = name.trim();
    if (!updatedName || updatedName.length > 100) {
      setError('Enter a name between 1 and 100 characters.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      const result = await authClient.updateUser({ name: updatedName });
      if (result.error) {
        throw new Error(result.error.message ?? 'Your profile could not be updated.');
      }
      toast.success('Profile updated.');
    } catch (cause) {
      const message =
        cause instanceof Error ? cause.message : 'Your profile could not be updated.';
      setError(message);
      toast.error(message);
    } finally {
      setSaving(false);
    }
  }

  const role = data.isAdmin ? 'Administrator' : 'Student';
  const displayName = user?.name.trim() || 'MedPrep learner';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const createdAt = user?.createdAt
    ? new Intl.DateTimeFormat(undefined, { dateStyle: 'long' }).format(
        new Date(user.createdAt),
      )
    : 'Not available';

  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 px-4 py-6 sm:px-6 sm:py-8">
      <PageHeading
        eyebrow="Your account"
        title="Profile"
        description="Manage the personal details associated with your MedPrep AI account."
        action={
          <Button asChild variant="outline">
            <Link href="/dashboard">
              <ArrowLeft aria-hidden="true" /> Dashboard
            </Link>
          </Button>
        }
      />

      <section className="rounded-xl border bg-card p-6 shadow-card">
        <div className="flex flex-wrap items-center gap-4 border-b pb-6">
          <span
            aria-hidden="true"
            className="grid size-16 place-items-center rounded-full bg-primary/10 font-display text-xl font-bold text-primary"
          >
            {initials || <CircleUserRound className="size-7" />}
          </span>
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{displayName}</h2>
            <p className="truncate text-sm text-muted-foreground">
              {user?.email ?? 'Email unavailable'}
            </p>
            <p className="mt-1 text-xs text-muted-foreground">{role} account</p>
          </div>
          <span className="ml-auto inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs">
            {user?.emailVerified ? (
              <CheckCircle2 aria-hidden="true" className="size-3.5 text-success" />
            ) : (
              <ShieldCheck aria-hidden="true" className="size-3.5 text-muted-foreground" />
            )}
            {user?.emailVerified ? 'Email verified' : 'Email not verified'}
          </span>
        </div>

        <form className="mt-6 max-w-xl space-y-5" onSubmit={saveProfile}>
          <div>
            <label htmlFor="profile-name" className="text-sm font-medium">
              Full name
            </label>
            <Input
              id="profile-name"
              className="mt-2"
              autoComplete="name"
              maxLength={100}
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </div>
          <div>
            <label htmlFor="profile-email" className="text-sm font-medium">
              Email address
            </label>
            <Input
              id="profile-email"
              className="mt-2"
              type="email"
              value={user?.email ?? ''}
              readOnly
              aria-describedby="email-help"
            />
            <p id="email-help" className="mt-1 text-xs text-muted-foreground">
              Email changes require the account verification flow and aren’t
              available from this profile form.
            </p>
          </div>
          <div className="rounded-lg bg-muted/50 p-4 text-sm">
            <p className="font-medium">Account details</p>
            <dl className="mt-3 grid gap-3 text-xs sm:grid-cols-2">
              <div>
                <dt className="text-muted-foreground">Role</dt>
                <dd className="mt-1 font-medium">{role}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Member since</dt>
                <dd className="mt-1 font-medium">{createdAt}</dd>
              </div>
              <div>
                <dt className="text-muted-foreground">Phone number</dt>
                <dd className="mt-1 font-medium">Not provided</dd>
              </div>
            </dl>
          </div>
          {error && (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          )}
          <Button type="submit" disabled={saving}>
            {saving ? 'Saving…' : 'Save profile'}
          </Button>
        </form>
      </section>
    </main>
  );
}
