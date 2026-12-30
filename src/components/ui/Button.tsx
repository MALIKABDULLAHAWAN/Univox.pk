import { cn } from '@/lib/utils';
import Link from 'next/link';

type ButtonProps = {
  variant?: 'primary' | 'accent' | 'secondary' | 'ghost';
  size?: 'large' | 'default' | 'compact';
  className?: string;
  children: React.ReactNode;
  href?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const variantStyles = {
  primary: 'bg-primary text-on-primary hover:bg-primary/90',
  accent: 'bg-accent text-on-accent hover:bg-accent/90',
  secondary: 'border border-border bg-surface text-text hover:bg-surface-muted',
  ghost: 'text-primary hover:bg-primary-soft',
};

const sizeStyles = {
  large: 'h-14 px-8 text-base',
  default: 'h-11 px-5 text-sm',
  compact: 'h-9 px-4 text-xs',
};

export default function Button({
  variant = 'primary',
  size = 'default',
  className,
  children,
  href,
  ...props
}: ButtonProps) {
  const classes = cn(
    'inline-flex items-center justify-center rounded-md font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed',
    variantStyles[variant],
    sizeStyles[size],
    className
  );

  if (href) {
    return (
      <Link href={href} className={classes}>
        {children}
      </Link>
    );
  }

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
