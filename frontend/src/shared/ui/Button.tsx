import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/shared/lib/cn';

type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    'bg-brand-orange text-white hover:bg-orange-700 active:scale-[0.98] shadow-sm hover:shadow-glow disabled:bg-orange-400',
  secondary:
    'bg-brand-navy text-white hover:bg-slate-800 active:scale-[0.98] dark:bg-brand-gold dark:text-brand-navy dark:hover:bg-amber-400',
  outline:
    'border border-slate-300 bg-transparent text-brand-navy hover:bg-slate-100 active:scale-[0.98] dark:border-slate-600 dark:text-slate-100 dark:hover:bg-slate-800',
  ghost:
    'bg-transparent text-brand-navy hover:bg-slate-100 active:scale-[0.98] dark:text-slate-100 dark:hover:bg-slate-800',
  danger: 'bg-red-600 text-white hover:bg-red-700 active:scale-[0.98] disabled:bg-red-400',
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'min-h-[38px] px-3 py-1.5 text-xs',
  md: 'min-h-[44px] px-4 py-2 text-sm',
  lg: 'min-h-[48px] px-6 py-3 text-base',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', loading = false, disabled, children, ...props },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={Boolean(disabled) || loading}
        className={cn(
          'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-ui focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-60',
          variantClasses[variant],
          sizeClasses[size],
          className,
        )}
        {...props}
      >
        {loading ? (
          <span
            aria-hidden="true"
            className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          />
        ) : null}
        {children}
      </button>
    );
  },
);

Button.displayName = 'Button';
