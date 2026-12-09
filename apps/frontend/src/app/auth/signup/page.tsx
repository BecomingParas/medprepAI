'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { useMutation } from '@tanstack/react-query';
import { z } from 'zod';
import { signUpSchema, type SignUpInput } from '@sass-project/shared';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { authClient } from '@/lib/auth-client';
import { AuthShell } from '../_components/AuthShell';

const signupFormSchema = signUpSchema
  .extend({ confirmPassword: z.string().min(1, 'Confirm your password.') })
  .refine((values) => values.password === values.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

type SignupFormValues = SignUpInput & { confirmPassword: string };
type SignupMutationInput = SignUpInput & { callbackURL: string };

function SignupForm() {
  const router = useRouter();
  const search = useSearchParams();
  const next = search.get('next');
  const [serverError, setServerError] = useState('');
  const [googleBusy, setGoogleBusy] = useState(false);
  const googleEnabled = process.env.NEXT_PUBLIC_GOOGLE_AUTH_ENABLED === 'true';
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<SignupFormValues>({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const signupMutation = useMutation({
    mutationFn: async ({ callbackURL, ...input }: SignupMutationInput) =>
      authClient.signUp.email({ ...input, callbackURL }),
    onSuccess: ({ error: signUpError }, input) => {
      if (signUpError) {
        setServerError(
          signUpError.code === 'USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL'
            ? 'An account already exists for this email. Sign in or request a verification code.'
            : signUpError.status === 429
              ? 'Too many sign-up attempts. Please wait a minute and try again.'
              : 'We could not create your account. Check your details and try again.',
        );
        return;
      }
      const params = new URLSearchParams({ email: input.email, sent: '1' });
      if (next) params.set('next', next);
      router.push(`/auth/verify-email?${params.toString()}`);
    },
    onError: () => {
      setServerError(
        'Authentication is temporarily unavailable. Please try again.',
      );
    },
  });

  function submit(values: SignupFormValues) {
    setServerError('');
    const parsed = signupFormSchema.safeParse(values);
    if (!parsed.success) {
      for (const issue of parsed.error.issues) {
        const field = issue.path[0];
        if (
          field === 'name' ||
          field === 'email' ||
          field === 'password' ||
          field === 'confirmPassword'
        ) {
          setError(field, { type: 'validation', message: issue.message });
        }
      }
      return;
    }
    const nextQuery = next ? `&next=${encodeURIComponent(next)}` : '';
    const input: SignUpInput = {
      name: parsed.data.name,
      email: parsed.data.email,
      password: parsed.data.password,
    };
    signupMutation.mutate({
      ...input,
      callbackURL: `/auth/login?flow=verified${nextQuery}`,
    });
  }

  async function signUpWithGoogle() {
    setGoogleBusy(true);
    setServerError('');
    try {
      const callbackURL = `/auth/login?flow=oauth${next ? `&next=${encodeURIComponent(next)}` : ''}`;
      const { error: signUpError } = await authClient.signIn.social({
        provider: 'google',
        callbackURL,
      });
      if (signUpError)
        setServerError('We could not start Google sign in. Please try again.');
    } catch {
      setServerError('We could not start Google sign in. Please try again.');
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <AuthShell
      title="Create your account"
      description="Create an account to save your study progress and plan."
    >
      {googleEnabled && (
        <Button
          type="button"
          variant="outline"
          className="mt-6 w-full"
          disabled={googleBusy || signupMutation.isPending}
          onClick={() => void signUpWithGoogle()}
        >
          Continue with Google
        </Button>
      )}
      <form
        className="mt-6 space-y-4"
        noValidate
        onSubmit={handleSubmit(submit)}
      >
        <div className="space-y-1.5">
          <label htmlFor="signup-name" className="text-sm font-medium">
            Full name
          </label>
          <Input
            id="signup-name"
            autoComplete="name"
            required
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'signup-name-error' : undefined}
            {...register('name')}
          />
          {errors.name && (
            <p
              id="signup-name-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.name.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="signup-email" className="text-sm font-medium">
            Email
          </label>
          <Input
            id="signup-email"
            type="email"
            autoComplete="email"
            required
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'signup-email-error' : undefined}
            {...register('email')}
          />
          {errors.email && (
            <p
              id="signup-email-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.email.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <label htmlFor="signup-password" className="text-sm font-medium">
            Password
          </label>
          <Input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(errors.password)}
            aria-describedby={
              errors.password ? 'signup-password-error' : undefined
            }
            {...register('password')}
          />
          {errors.password && (
            <p
              id="signup-password-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.password.message}
            </p>
          )}
        </div>
        <div className="space-y-1.5">
          <label
            htmlFor="signup-confirm-password"
            className="text-sm font-medium"
          >
            Confirm password
          </label>
          <Input
            id="signup-confirm-password"
            type="password"
            autoComplete="new-password"
            required
            aria-invalid={Boolean(errors.confirmPassword)}
            aria-describedby={
              errors.confirmPassword
                ? 'signup-confirm-password-error'
                : undefined
            }
            {...register('confirmPassword')}
          />
          {errors.confirmPassword && (
            <p
              id="signup-confirm-password-error"
              role="alert"
              className="text-xs text-destructive"
            >
              {errors.confirmPassword.message}
            </p>
          )}
        </div>
        {serverError && (
          <p role="alert" className="text-sm text-destructive">
            {serverError}
          </p>
        )}
        <Button
          type="submit"
          className="w-full"
          disabled={signupMutation.isPending}
        >
          {signupMutation.isPending ? 'Please wait…' : 'Create account'}
        </Button>
      </form>
      <p className="mt-6 border-t pt-5 text-center text-sm text-muted-foreground">
        Already have an account?{' '}
        <Link
          className="font-semibold text-primary underline-offset-4 hover:underline"
          href={`/auth/login${next ? `?next=${encodeURIComponent(next)}` : ''}`}
        >
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={<main className="min-h-[65vh]" aria-label="Loading sign up" />}
    >
      <SignupForm />
    </Suspense>
  );
}
