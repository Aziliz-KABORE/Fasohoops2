import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export function Card({
  children,
  className,
  interactive = false,
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
}) {
  return (
    <div
      className={cn(
        'rounded-card border border-slate-200/80 bg-surface-cardLight p-5 shadow-card dark:border-slate-700/70 dark:bg-surface-cardDark',
        interactive &&
          'transition-all duration-ui hover:-translate-y-0.5 hover:border-brand-orange/50 hover:shadow-elevated',
        className,
      )}
    >
      {children}
    </div>
  );
}
