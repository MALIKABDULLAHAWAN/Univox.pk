import { cn } from '@/lib/utils';
import Link from 'next/link';

type ButtonProps = {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'large' | 'default' | 'compact';
  className?: string;
  children: React.ReactNode;
  href?: string;
} & React.ButtonHTMLAttributes<HTMLButtonElement>;

const variantStyles = {
  primary: 'bg-primary text-white hover:bg-primary/90',
  secondary: 'border border-border text-text hover:bg-surface-muted',
  ghost: 'text-primary hover:bg-primary-soft',
};

const sizeStyles = {
  large: 'h-12 px-8 text-base',
  default: 'h-10 px-6 text-sm',
  compact: 'h-8 px-4 text-xs',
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
    'inline-flex items-center justify-center rounded-full font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50 disabled:cursor-not-allowed',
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
