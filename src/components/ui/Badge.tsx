import { cn } from '@/lib/utils';

type BadgeType = 'verified' | 'evidence' | 'confirmed';

type BadgeProps = {
  type?: BadgeType;
  className?: string;
  children?: React.ReactNode;
};

const badgeConfig = {
  verified: {
    label: 'Verified student',
  },
  evidence: {
    label: 'Evidence attached',
  },
  confirmed: {
    label: 'Community confirmed',
  },
};

export default function Badge({ type, className, children }: BadgeProps) {
  if (type && badgeConfig[type]) {
    const { label } = badgeConfig[type];
    return <span className={cn('text-xs text-text-muted', className)}>{children || label}</span>;
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium border',
        className
      )}
    >
      {children}
    </span>
  );
}
