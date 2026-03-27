import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const buttonVariants = cva(
  [
    'type-label inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg',
    'transition-all duration-200 ease-[cubic-bezier(0.2,0,0,1)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-accent)] focus-visible:shadow-[var(--shadow-accent-glow)]',
    'disabled:pointer-events-none disabled:opacity-40',
    '[&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0',
  ].join(' '),
  {
    variants: {
      variant: {
        default: [
          'bg-[var(--accent)] text-[var(--accent-foreground)] font-semibold',
          'hover:bg-[var(--accent-hover)] hover:shadow-[var(--shadow-accent-glow)]',
          'active:brightness-90 active:scale-[0.97]',
        ].join(' '),
        soft: [
          'bg-[var(--accent-soft)] text-[var(--accent)] font-medium',
          'hover:bg-[var(--accent-soft-hover)] hover:shadow-[0_0_12px_var(--glow-accent)]',
          'active:scale-[0.97]',
        ].join(' '),
        secondary: [
          'bg-[var(--bg-tertiary)] text-[var(--text-primary)] shadow-[var(--shadow-card)]',
          'hover:bg-[var(--bg-hover)] hover:shadow-[var(--shadow-elevated)]',
          'active:scale-[0.97]',
        ].join(' '),
        ghost: [
          'text-[var(--text-secondary)]',
          'hover:bg-[var(--bg-hover)] hover:text-[var(--text-primary)]',
          'active:scale-[0.96]',
        ].join(' '),
        outline: [
          'border border-[var(--border)] bg-transparent text-[var(--text-primary)]',
          'hover:bg-[var(--bg-hover)] hover:border-[var(--border-accent)] hover:shadow-[var(--shadow-card)]',
          'active:scale-[0.97]',
        ].join(' '),
        danger: [
          'bg-[var(--danger-bg)] text-[var(--danger)]',
          'hover:bg-[var(--danger)]/20 hover:shadow-[0_0_12px_rgba(248,113,113,0.1)]',
          'active:scale-[0.97]',
        ].join(' '),
        link: 'text-[var(--accent)] underline-offset-4 hover:underline',
      },
      size: {
        default: 'h-[var(--density-control-height)] px-3.5 py-2',
        sm: 'h-[var(--density-control-height-sm)] rounded-lg px-3',
        lg: 'h-[var(--density-control-height-lg)] rounded-lg px-5',
        icon: 'h-[var(--density-control-height)] w-[var(--density-control-height)]',
        'icon-sm': 'h-[var(--density-control-height-sm)] w-[var(--density-control-height-sm)]',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
  },
);
Button.displayName = 'Button';

export { Button };
