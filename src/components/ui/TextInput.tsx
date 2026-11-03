import { cn } from '@/lib/utils';
import { forwardRef } from 'react';

type TextInputProps = {
  label: string;
  helperText?: string;
  errorText?: string;
  className?: string;
} & React.InputHTMLAttributes<HTMLInputElement>;

const TextInput = forwardRef<HTMLInputElement, TextInputProps>(({
  label,
  helperText,
  errorText,
  className,
  id,
  disabled,
  ...props
}, ref) => {
  const inputId = id || label.toLowerCase().replace(/\s+/g, '-');

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-sm font-medium text-text">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        className={cn(
          'h-12 px-4 rounded-[12px] bg-surface border text-text placeholder:text-text-muted transition-colors focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed',
          errorText ? 'border-red-500 focus:ring-red-500' : 'border-border',
          className
        )}
        {...props}
      />
      {errorText ? (
        <p className="text-xs text-red-600">{errorText}</p>
      ) : helperText ? (
        <p className="text-xs text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
});

TextInput.displayName = 'TextInput';

export default TextInput;
