'use client';

import { Suspense, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '../_components/AuthShell';

function VerificationForm() {
  const router = useRouter();
  const search = useSearchParams();
  const [email, setEmail] = useState(search.get('email') ?? '');
  const [otp, setOtp] = useState('');
  const [busy, setBusy] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(
    search.get('sent')
      ? 'If your account needs verification, a code is on the way.'
      : '',
  );

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(
      () => setCooldown((value) => Math.max(value - 1, 0)),
      1000,
    );
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { error: verifyError } = await authClient.emailOtp.verifyEmail({
        email,
        otp,
      });
      if (verifyError) {
        setError(
          'That code is invalid or expired. Request a new code and try again.',
        );
        return;
      }
      router.replace('/auth/login?flow=verified');
    } catch {
      setError('We could not verify your email. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  async function resend() {
    if (busy || cooldown > 0) return;
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const { error: sendError } =
        await authClient.emailOtp.sendVerificationOtp({
          email,
          type: 'email-verification',
        });
      if (sendError) {
        setError(
          'We could not send a verification code. Check your email and try again later.',
        );
        return;
      }
      setOtp('');
      setCooldown(60);
      setNotice(
        'If your account needs verification, a new code is on the way.',
      );
    } catch {
      setError(
        'We could not send a verification code. Check your email and try again later.',
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell
      title="Enter your verification code"
      description="Enter the 6-digit code sent to your email. It expires in 10 minutes."
    >
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={(event) => void verify(event)}
      >
        <div className="space-y-1.5">
          <label htmlFor="verify-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="verify-email"
            type="email"
            autoComplete="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>
        <div className="space-y-1.5">
          <p className="text-sm text-muted-foreground">
            Enter the code sent to {email}.
          </p>
          <label htmlFor="verify-otp" className="text-sm font-medium">
            6-digit verification code
          </label>
          <Input
            id="verify-otp"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            required
            value={otp}
            onChange={(event) =>
              setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))
            }
          />
        </div>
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
        <Button
          type="submit"
          className="w-full"
          disabled={busy || otp.length !== 6}
        >
          {busy ? 'Please wait…' : 'Verify email'}
        </Button>
      </form>
      <button
        type="button"
        className="mt-4 w-full text-center text-xs text-primary underline-offset-4 hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground"
        disabled={busy || cooldown > 0 || !email}
        onClick={() => void resend()}
      >
        {cooldown > 0
          ? `Resend code in ${cooldown}s`
          : 'Didn’t get the code? Resend'}
      </button>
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

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <main
          className="min-h-[65vh]"
          aria-label="Loading email verification"
        />
      }
    >
      <VerificationForm />
    </Suspense>
  );
}
