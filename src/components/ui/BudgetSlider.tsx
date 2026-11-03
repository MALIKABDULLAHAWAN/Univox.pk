'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

type BudgetSliderProps = {
  min?: number;
  max?: number;
  step?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  className?: string;
};

export default function BudgetSlider({
  min = 50000,
  max = 1500000,
  step = 25000,
  defaultValue = 300000,
  onChange,
  className,
}: BudgetSliderProps) {
  const [value, setValue] = useState(defaultValue);

  const getTier = (val: number) => {
    if (val < 250000) return { label: 'Budget-friendly', style: 'text-emerald-700 dark:text-emerald-400' };
    if (val < 600000) return { label: 'Mid-range', style: 'text-amber-700 dark:text-amber-400' };
    return { label: 'Premium', style: 'text-violet-700 dark:text-violet-400' };
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = Number(e.target.value);
    setValue(newVal);
    onChange?.(newVal);
  };

  const tier = getTier(value);

  return (
    <div className={cn('flex flex-col gap-3 w-full', className)}>
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium text-text">Max Yearly Budget</span>
        <div className="text-right">
          <span className="font-bold text-base text-text">PKR {value.toLocaleString()}</span>
          <span className={cn('block text-xs font-medium', tier.style)}>{tier.label}</span>
        </div>
      </div>

      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={handleChange}
        className="w-full h-3 bg-surface-muted rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus:ring-2 focus:ring-primary"
      />

      <div className="flex justify-between text-xs text-text-muted">
        <span>PKR {min.toLocaleString()}</span>
        <span>PKR {max.toLocaleString()}</span>
      </div>
    </div>
  );
}
