import { useId } from 'react';

// Same look as the Input component
export default function Textarea({ label, className = '', ...props }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg-muted">
        {label}
      </label>
      <textarea
        id={id}
        className={`w-full rounded-lg border border-line-strong bg-surface-2 px-3 py-2 text-sm text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg ${className}`}
        {...props}
      />
    </div>
  );
}
