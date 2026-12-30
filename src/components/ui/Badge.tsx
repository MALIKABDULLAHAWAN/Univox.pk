import { cn } from '@/lib/utils';
import { ShieldCheck, Paperclip, Users } from 'lucide-react';

type BadgeType = 'verified' | 'evidence' | 'confirmed';

type BadgeProps = {
  type?: BadgeType;
  className?: string;
  children?: React.ReactNode;
};

const badgeConfig = {
  verified: {
    label: 'Verified student',
    icon: ShieldCheck,
    style: 'border-border bg-surface-muted text-text',
  },
  evidence: {
    label: 'Evidence attached',
    icon: Paperclip,
    style: 'border-border bg-surface-muted text-text',
  },
  confirmed: {
    label: 'Community confirmed',
    icon: Users,
    style: 'border-border bg-surface-muted text-text',
  },
};

export default function Badge({ type, className, children }: BadgeProps) {
  if (type && badgeConfig[type]) {
    const { label, icon: Icon, style } = badgeConfig[type];
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border',
          style,
          className
        )}
      >
        <Icon className="w-3.5 h-3.5" />
        <span>{children || label}</span>
      </span>
    );
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border',
        className
      )}
    >
      {children}
    </span>
  );
}
