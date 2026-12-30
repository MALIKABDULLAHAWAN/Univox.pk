'use client';

import { cn } from '@/lib/utils';
import { forwardRef, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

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
  // Typing a password blind on a phone is where sign-ins go wrong.
  const secret = props.type === 'password';
  const [shown, setShown] = useState(false);

  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label htmlFor={inputId} className="text-sm font-medium text-text">
        {label}
      </label>
      <div className="relative">
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-describedby={noteId}
          aria-invalid={errorText ? true : undefined}
          className={cn(
            'field disabled:opacity-50 disabled:cursor-not-allowed',
            errorText && 'border-danger',
            secret && 'pr-12',
            className
          )}
          {...props}
          type={shown ? 'text' : props.type}
        />
        {secret && (
          <button
            type="button"
            aria-label="Show password"
            aria-pressed={shown}
            onClick={() => setShown(!shown)}
            className="absolute inset-y-0 right-0 grid w-12 place-items-center rounded-full text-text-muted"
          >
            {shown ? <EyeOff className="h-5 w-5" aria-hidden /> : <Eye className="h-5 w-5" aria-hidden />}
          </button>
        )}
      </div>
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
