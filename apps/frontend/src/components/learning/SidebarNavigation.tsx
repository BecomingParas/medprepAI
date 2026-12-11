'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  getActiveLearningNavigationHref,
  getVisibleLearningNavigationGroups,
  type LearningRole,
} from '@/config/learning-navigation';

type SidebarNavigationProps = {
  compact: boolean;
  role: LearningRole;
  onNavigate: () => void;
};

export function SidebarNavigation({
  compact,
  role,
  onNavigate,
}: SidebarNavigationProps) {
  const pathname = usePathname();
  const groups = getVisibleLearningNavigationGroups(role);
  const activeHref = getActiveLearningNavigationHref(pathname, role);

  return (
    <nav aria-label="Learning workspace" className="space-y-5">
      {groups.map((group) => (
        <section key={group.label} className="space-y-1">
          {!compact && (
            <h2 className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
              {group.label}
            </h2>
          )}
          <ul className="space-y-1">
            {group.items.map((item) => {
              const active = item.href === activeHref;
              const Icon = item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    aria-label={compact ? item.label : undefined}
                    title={compact ? item.label : undefined}
                    onClick={onNavigate}
                    className={`flex min-h-11 items-center rounded-md border py-2.5 text-[13px] font-medium transition-colors ${
                      compact ? 'justify-center px-2' : 'gap-3 px-3'
                    } ${
                      active
                        ? 'border-primary/15 bg-primary/8 text-primary shadow-sm'
                        : 'border-transparent text-muted-foreground hover:bg-muted hover:text-foreground'
                    }`}
                  >
                    <Icon
                      aria-hidden="true"
                      className={`size-[18px] shrink-0 ${
                        active ? 'text-primary' : ''
                      }`}
                      strokeWidth={1.7}
                    />
                    {!compact && (
                      <span className="min-w-0 flex-1 truncate">
                        {item.label}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
