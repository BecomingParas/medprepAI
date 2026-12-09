import type { ReactNode } from 'react';
import Link from 'next/link';
import { GraduationCap, Stethoscope } from 'lucide-react';

export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <main
      id="main-content"
      className="mx-auto flex min-h-[65vh] w-full max-w-6xl items-center px-5 py-10 sm:px-8"
    >
      <div className="mx-auto grid w-full overflow-hidden rounded-xl border bg-card shadow-card md:grid-cols-[minmax(240px,0.8fr)_minmax(0,1.2fr)]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-hero p-8 text-navy-foreground md:flex lg:p-10">
          <Link
            href="/home"
            className="relative flex items-center gap-3 font-display text-lg font-extrabold"
          >
            <span className="grid size-10 place-items-center rounded-lg bg-white/10">
              <Stethoscope className="size-5 text-hero-accent" />
            </span>
            <span>
              MedPrep <span className="text-hero-accent">AI</span>
            </span>
          </Link>
          <div className="relative py-10">
            <GraduationCap
              className="size-9 text-hero-accent"
              strokeWidth={1.6}
            />
            <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-hero-accent">
              Medical entrance preparation
            </p>
            <p className="mt-3 font-display text-2xl font-bold leading-snug">
              Your next step toward a future in healthcare.
            </p>
            <p className="mt-3 text-sm leading-6 text-navy-foreground/75">
              Keep your practice, progress and study plan together in one place.
            </p>
          </div>
          <p className="relative text-xs text-navy-foreground/60">
            NEPAL · MECEE-BL
          </p>
        </aside>
        <section className="p-6 sm:p-9 lg:p-12">
          <Link
            href="/home"
            className="font-display text-sm font-extrabold md:hidden"
          >
            MedPrep <span className="text-primary">AI</span>
          </Link>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-accent">
            Your learning workspace
          </p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 max-w-md text-sm leading-6 text-muted-foreground">
            {description}
          </p>
          {children}
        </section>
      </div>
    </main>
  );
}
