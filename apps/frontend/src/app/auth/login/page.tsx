'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/hooks/useAuth';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '../_components/AuthShell';

function safeNext(value: string | null): string {
  return value?.startsWith('/') &&
    !value.startsWith('//') &&
    !value.includes('\\')
    ? value
    : '/dashboard';
}
function LoginForm() {
  const router = useRouter();
  const search = useSearchParams();
  const { user, loading } = useAuth();
  const next = safeNext(search.get('next'));
  const flow = search.get('flow');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === 'true';

  useEffect(() => {
    if (user && !loading) {
      router.replace(next);
      router.refresh();
    }
  }, [loading, next, router, user]);

  useEffect(() => {
    if (flow === 'verified')
      setError('Your email is verified. Sign in with your email and password.');
    else if (flow === 'oauth' && !loading && !user)
      setError(
        'Google sign in did not complete. Try again or use email and password.',
      );
    else if (search.has('error'))
      setError('That sign-in or email link is invalid or has expired.');
  }, [flow, loading, search, user]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { error: signInError } = await authClient.signIn.email({
        email,
        password,
        rememberMe: true,
      });
      if (signInError) {
        if (signInError.status === 403) {
          router.push(`/auth/verify-email?email=${encodeURIComponent(email)}`);
          return;
        }
        setError(
          'We could not sign you in. Check your email and password, then try again.',
        );
        return;
      }
      router.replace(next);
      router.refresh();
    } catch {
      setError('Authentication is temporarily unavailable. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function signInWithGoogle() {
    setBusy(true);
    setError('');
    try {
      const callbackURL = `/auth/login?flow=oauth&next=${encodeURIComponent(next)}`;
      const { error: signInError } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (signInError)
        setError('We could not start Google sign in. Please try again.');
    } catch {
      setError('We could not start Google sign in. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to continue your study plan and keep your progress together."
    >
      {googleEnabled && (
        <>
          <Button
            type="button"
            variant="outline"
            className="mt-6 w-full"
            disabled={busy}
            onClick={() => void signInWithGoogle()}
          >
            Continue with Google
          </Button>
          <p className="my-4 text-center text-xs text-muted-foreground">
            or continue with email
          </p>
        </>
      )}
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(event) => void submit(event)}
      >
        <div className="space-y-1.5">
          <label htmlFor="login-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <label htmlFor="login-password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="login-password"
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>
        <div className="flex justify-end">
          <Link
            className="text-xs font-medium text-primary underline-offset-4 hover:underline"
            href="/auth/forgot-password"
          >
            Forgot password?
          </Link>
        </div>
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy ? 'Please wait…' : 'Sign in'}
        </Button>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
        New to MedPrep AI?{' '}
        <Link
          className="font-semibold text-primary underline-offset-4 hover:underline"
          href={`/auth/signup${next === '/dashboard' ? '' : `?next=${encodeURIComponent(next)}`}`}
        >
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<main className="min-h-[65vh]" aria-label="Loading sign in" />}
    >
      <LoginForm />
    </Suspense>
  );
}
