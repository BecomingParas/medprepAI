'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useQueryClient, useSuspenseQuery } from '@tanstack/react-query';
import {
  ArrowUpRight,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronRight,
  Home,
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Search,
  Stethoscope,
  Sun,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { useAuth } from '@/hooks/useAuth';
import { authClient } from '@/lib/auth-client';
import {
  endStudySession,
  learningOptions,
  startStudySession,
  touchStudySession,
} from '@/lib/learning';
import {
  getActiveLearningNavigationHref,
  getVisibleLearningNavigationGroups,
  type LearningRole,
} from '@/config/learning-navigation';
import { SidebarNavigation } from '@/components/learning/SidebarNavigation';

export function ThemeToggle() {
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const sync = () =>
      setDark(document.documentElement.classList.contains('dark'));
    sync();
    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });
    return () => observer.disconnect();
  }, []);

  function toggleTheme() {
    const next = !document.documentElement.classList.contains('dark');
    document.documentElement.classList.toggle('dark', next);
    localStorage.setItem('medprep-theme', next ? 'dark' : 'light');
    setDark(next);
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      title={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      aria-label="Toggle dark mode"
      aria-pressed={dark}
      onClick={toggleTheme}
    >
      {dark ? <Sun aria-hidden="true" /> : <Moon aria-hidden="true" />}
    </Button>
  );
}

export function LearningShell({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(learningOptions());
  const { user } = useAuth();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [searchText, setSearchText] = useState('');
  const queryClient = useQueryClient();
  const router = useRouter();
  const adminPermissionKeys = [
    'content:manage',
    'users:manage',
    'analytics:view',
    'reports:manage',
    'finance:view',
    'payments:manage',
    'refunds:manage',
    'settings:manage',
    'roles:manage',
    'audit-logs:view',
  ];
  const role: LearningRole = data.permissions.some((permission) =>
    adminPermissionKeys.includes(permission),
  )
    ? 'admin'
    : 'student';
  const visibleLinks = useMemo(
    () =>
      getVisibleLearningNavigationGroups(
        role,
        data.canManageUsers,
        data.permissions,
      ).flatMap(
        (group) => group.items,
      ),
    [data.canManageUsers, data.permissions, role],
  );
  const searchResults = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return query
      ? visibleLinks.filter((link) => link.label.toLowerCase().includes(query))
      : visibleLinks.slice(0, 5);
  }, [searchText, visibleLinks]);
  const roleLabel = role === 'admin' ? 'Administrator' : 'Student';
  const displayName = user?.name.trim() || 'My workspace';
  const homeHref =
    role === 'admin' ? visibleLinks[0]?.href ?? '/admin/analytics' : '/dashboard';
  const workspaceLabel =
    role === 'admin' ? 'Admin workspace' : 'Learning workspace';
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('');
  const activeHref = getActiveLearningNavigationHref(
    pathname,
    role,
    data.canManageUsers,
    data.permissions,
  );
  const pageTitle =
    (pathname === '/dashboard/activity'
      ? 'Practice activity'
      : visibleLinks.find((link) => link.href === activeHref)?.label) ??
    'Learning workspace';

  useEffect(() => {
    setCollapsed(localStorage.getItem('medprep-sidebar-collapsed') === 'true');
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (role === 'admin' && pathname === '/dashboard') {
      router.replace(homeHref);
    }
  }, [homeHref, pathname, role, router]);

  useEffect(() => {
    if (!user?.id || role === 'admin') return;

    let disposed = false;
    let sessionId: string | null = null;
    let interval: number | undefined;
    let reportedError = false;
    let lastInteractionAt = Date.now();
    const reportError = (error: unknown) => {
      if (reportedError) return;
      reportedError = true;
      toast.error(
        error instanceof Error
          ? `Study time could not be tracked: ${error.message}`
          : 'Study time could not be tracked.',
      );
    };
    const noteInteraction = () => {
      lastInteractionAt = Date.now();
    };
    window.addEventListener('pointerdown', noteInteraction, { passive: true });
    window.addEventListener('keydown', noteInteraction);
    window.addEventListener('touchstart', noteInteraction, { passive: true });

    void startStudySession('LEARNING')
      .then((session) => {
        if (disposed) {
          void endStudySession(session.id).catch(reportError);
          return;
        }
        sessionId = session.id;
        interval = window.setInterval(() => {
          if (
            !sessionId ||
            document.visibilityState !== 'visible' ||
            Date.now() - lastInteractionAt > 120_000
          ) {
            return;
          }
          void touchStudySession(sessionId).catch(reportError);
        }, 60_000);
      })
      .catch(reportError);

    return () => {
      disposed = true;
      window.removeEventListener('pointerdown', noteInteraction);
      window.removeEventListener('keydown', noteInteraction);
      window.removeEventListener('touchstart', noteInteraction);
      if (interval !== undefined) window.clearInterval(interval);
      if (sessionId) void endStudySession(sessionId).catch(reportError);
    };
  }, [role, user?.id]);

  function toggleSidebar() {
    setCollapsed((value) => {
      const next = !value;
      localStorage.setItem('medprep-sidebar-collapsed', String(next));
      return next;
    });
  }

  async function signOut() {
    await queryClient.cancelQueries();
    try {
      const { error } = await authClient.signOut();
      if (error) {
        toast.error(error.message);
        return;
      }
      queryClient.clear();
      router.replace('/auth/login');
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : 'Could not sign out.',
      );
    }
  }

  function renderNavigation(isCompact: boolean) {
    return (
      <>
        <Link
          href={homeHref}
          className={`flex items-center border-b pb-5 pt-4 font-display text-lg font-extrabold ${
            isCompact ? 'justify-center px-0' : 'gap-3 px-2'
          }`}
          aria-label="MedPrep AI workspace"
          onClick={() => setOpen(false)}
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-primary text-primary-foreground">
            <Stethoscope aria-hidden="true" className="size-5" />
          </span>
          {!isCompact && (
            <span>
              MedPrep <span className="text-accent">AI</span>
              <small className="mt-1 block text-[10px] font-medium text-muted-foreground">
                {role === 'admin' ? 'ADMIN WORKSPACE' : 'NEPAL · MECEE-BL'}
              </small>
            </span>
          )}
        </Link>
        <SidebarNavigation
          compact={isCompact}
          role={role}
          canManageUsers={data.canManageUsers}
          permissions={data.permissions}
          onNavigate={() => setOpen(false)}
        />
        <div className="mt-auto pt-6">
          {!isCompact && (
            <div className="border-t px-2 pt-4">
              <p className="flex items-center gap-2 text-xs font-semibold">
                <span className="size-1.5 rounded-full bg-accent" />
                One concept at a time.
              </p>
              <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                Your medical journey, a little clearer.
              </p>
            </div>
          )}
          <Button
            variant="ghost"
            className={`mt-3 w-full text-muted-foreground ${
              isCompact ? 'justify-center px-2' : 'justify-start'
            }`}
            aria-label="Sign out"
            title={isCompact ? 'Sign out' : undefined}
            onClick={() => void signOut()}
          >
            <LogOut aria-hidden="true" />
            {!isCompact && 'Sign out'}
          </Button>
        </div>
      </>
    );
  }

  return (
    <div className={`min-h-screen ${collapsed ? 'md:pl-20' : 'md:pl-64'}`}>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-background focus:p-3"
      >
        Skip to content
      </a>
      <aside
        className={`sidebar-scrollbar-hidden fixed bottom-0 left-0 top-0 z-30 hidden flex-col overflow-y-auto border-r bg-card px-4 pb-4 md:flex ${
          collapsed ? 'w-20' : 'w-64'
        }`}
      >
        {renderNavigation(collapsed)}
        <Button
          variant="ghost"
          size="icon"
          className="absolute right-2 top-3 size-8"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-expanded={!collapsed}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          onClick={toggleSidebar}
        >
          {collapsed ? (
            <PanelLeftOpen aria-hidden="true" />
          ) : (
            <PanelLeftClose aria-hidden="true" />
          )}
        </Button>
      </aside>

      <header className="sticky top-0 z-20 flex h-[68px] items-center justify-between gap-3 border-b bg-background/95 px-4 backdrop-blur sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                aria-label="Open learning menu"
                aria-expanded={open}
                className="md:hidden"
              >
                <Menu aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent
              side="left"
              className="sidebar-scrollbar-hidden flex w-72 flex-col overflow-y-auto px-5"
            >
              <SheetTitle className="sr-only">Learning navigation</SheetTitle>
              {renderNavigation(false)}
            </SheetContent>
          </Sheet>
          <div className="flex min-w-0 items-center gap-2 text-xs">
            <Link
              href={homeHref}
              className="hidden text-muted-foreground hover:text-foreground sm:inline"
            >
              {workspaceLabel}
            </Link>
            <ChevronRight
              aria-hidden="true"
              className="hidden size-3 text-muted-foreground sm:block"
            />
            <span className="truncate font-medium">{pageTitle}</span>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <details className="group relative">
            <summary className="flex h-10 cursor-pointer list-none items-center gap-2 rounded-md px-2 text-muted-foreground hover:bg-muted hover:text-foreground sm:border sm:bg-card sm:px-3">
              <Search aria-hidden="true" className="size-4" />
              <span className="hidden text-xs sm:inline">Search workspace</span>
              <span className="sr-only">Open workspace search</span>
            </summary>
            <div className="absolute right-0 top-12 z-40 w-[min(21rem,calc(100vw-2rem))] rounded-xl border bg-popover p-3 text-popover-foreground shadow-xl">
              <label htmlFor="workspace-search" className="sr-only">
                Search workspace pages
              </label>
              <input
                id="workspace-search"
                autoComplete="off"
                className="h-10 w-full rounded-md border bg-background px-3 text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
                placeholder="Search pages…"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              <p className="px-2 pb-1 pt-3 text-[10px] font-semibold uppercase text-muted-foreground">
                Workspace pages
              </p>
              <ul className="max-h-64 overflow-y-auto">
                {searchResults.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="flex items-center justify-between rounded-md px-2 py-2 text-sm hover:bg-muted"
                      onClick={() => setSearchText('')}
                    >
                      {link.label}
                      <ArrowUpRight
                        aria-hidden="true"
                        className="size-3.5 text-muted-foreground"
                      />
                    </Link>
                  </li>
                ))}
                {!searchResults.length && (
                  <li className="px-2 py-3 text-xs text-muted-foreground">
                    No matching pages.
                  </li>
                )}
              </ul>
            </div>
          </details>

          <ThemeToggle />
          <span aria-hidden="true" className="mx-1 h-5 border-l" />
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                aria-label="Open account menu"
                className="gap-2 px-2"
              >
                <span
                  aria-hidden="true"
                  className="grid size-8 place-items-center rounded-full border border-accent/20 bg-accent/10 text-xs font-bold text-accent"
                >
                  {initials.slice(0, 2) || <Stethoscope className="size-4" />}
                </span>
                <span className="hidden max-w-36 truncate text-xs sm:inline">
                  {displayName}
                </span>
                <ChevronDown aria-hidden="true" className="size-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuLabel className="font-normal">
                <span className="block truncate text-sm font-semibold">
                  {displayName}
                </span>
                <span className="mt-1 block truncate text-xs text-muted-foreground">
                  {user?.email ?? 'MedPrep AI Nepal'}
                </span>
                <span className="mt-1 block text-[11px] text-muted-foreground">
                  {roleLabel} account
                </span>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem asChild>
                <Link href="/dashboard/profile">
                  <Home aria-hidden="true" />
                  Profile and settings
                </Link>
              </DropdownMenuItem>
              {role === 'admin' ? (
                <DropdownMenuItem asChild>
                  <Link href="/admin">
                    <Home aria-hidden="true" />
                    Admin overview
                  </Link>
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem asChild>
                  <Link href="/progress">
                    <ChartNoAxesCombined aria-hidden="true" />
                    Performance analytics
                  </Link>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => void signOut()}>
                <LogOut aria-hidden="true" />
                Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main id="main-content" className="learning-content study-enter">
        {children}
      </main>
    </div>
  );
}
