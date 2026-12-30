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

  const noteId = errorText || helperText ? `${inputId}-note` : undefined;

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-sm font-medium text-text">
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        disabled={disabled}
        aria-describedby={noteId}
        aria-invalid={errorText ? true : undefined}
        className={cn(
          'field disabled:opacity-50 disabled:cursor-not-allowed',
          errorText && 'border-danger',
          className
        )}
        {...props}
      />
      {errorText ? (
        <p id={noteId} className="text-xs text-danger">{errorText}</p>
      ) : helperText ? (
        <p id={noteId} className="text-xs text-text-muted">{helperText}</p>
      ) : null}
    </div>
  );
});

TextInput.displayName = 'TextInput';

export default TextInput;
