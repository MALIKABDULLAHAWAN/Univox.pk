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
    style: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-800',
  },
  evidence: {
    label: 'Evidence attached',
    icon: Paperclip,
    style: 'bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-800',
  },
  confirmed: {
    label: 'Community confirmed',
    icon: Users,
    style: 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-800',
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
