'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { passwordSchema } from '@sass-project/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '../_components/AuthShell';

function PasswordRecoveryForm() {
  const search = useSearchParams();
  const token = search.get('token');
  const isReset = search.get('flow') === 'reset';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    setNotice('');
    try {
      if (!isReset) {
        const { error: requestError } = await authClient.requestPasswordReset({
          email,
          redirectTo: '/auth/forgot-password?flow=reset',
        });
        if (requestError) {
          setError(
            'We could not process that request. Please try again later.',
          );
          return;
        }
        setNotice(
          'If an account exists for that email, a password reset link will be sent.',
        );
        return;
      }
      if (!token) {
        setError(
          'This reset link is invalid or incomplete. Request a new link to continue.',
        );
        return;
      }
      const parsed = passwordSchema.safeParse(password);
      if (!parsed.success) {
        setError(parsed.error.issues[0]?.message ?? 'Choose a valid password.');
        return;
      }
      if (password !== confirmation) {
        setError('Passwords do not match.');
        return;
      }
      const { error: resetError } = await authClient.resetPassword({
        newPassword: password,
        token,
      });
      if (resetError) {
        setError(
          'This reset link may have expired. Request a new one and try again.',
        );
        return;
      }
      setNotice('Your password has been updated. You can now sign in.');
    } catch {
      setError('Authentication is temporarily unavailable. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  if (isReset && !token) {
    return (
      <AuthShell
        title="Reset link invalid"
        description="This reset link is invalid or incomplete. Request a new link to continue."
      >
        <Link
          className="mt-6 inline-flex text-sm font-semibold text-primary underline-offset-4 hover:underline"
          href="/auth/forgot-password"
        >
          Request a new link
        </Link>
      </AuthShell>
    );
  }

  return (
    <AuthShell
      title={isReset ? 'Choose a new password' : 'Forgot your password?'}
      description={
        isReset
          ? 'Choose a new password for your MedPrep AI account.'
          : 'Enter your account email and we’ll send a secure reset link.'
      }
    >
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(event) => void submit(event)}
      >
        {!isReset ? (
          <div className="space-y-1.5">
            <label htmlFor="forgot-email" className="text-sm font-medium">
              Email
            </label>
            <Input
              id="forgot-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </div>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="reset-password" className="text-sm font-medium">
                New password
              </label>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="reset-confirm-password"
                className="text-sm font-medium"
              >
                Confirm password
              </label>
              <Input
                id="reset-confirm-password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmation}
                onChange={(event) => setConfirmation(event.target.value)}
              />
            </div>
          </>
        )}
        {notice && (
          <p role="status" className="text-sm text-muted-foreground">
            {notice}
          </p>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <Button type="submit" className="w-full" disabled={busy}>
          {busy
            ? 'Please wait…'
            : isReset
              ? 'Update password'
              : 'Send reset link'}
        </Button>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
        <Link
          className="font-semibold text-primary underline-offset-4 hover:underline"
          href="/auth/login"
        >
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="min-h-[65vh]" aria-label="Loading password recovery" />
      }
    >
      <PasswordRecoveryForm />
    </Suspense>
  );
}
