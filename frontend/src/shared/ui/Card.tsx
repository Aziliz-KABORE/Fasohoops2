import type { ReactNode } from 'react';
import { cn } from '@/shared/lib/cn';

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        'rounded-card border border-slate-200/80 bg-surface-cardLight p-5 shadow-card dark:border-slate-700/70 dark:bg-surface-cardDark',
        className,
      )}
    >
      {children}
    </div>
  );
}
