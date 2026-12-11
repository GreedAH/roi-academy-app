import { useId } from 'react';

// Same look as the Input component. options: [{ value, label }]
export default function Select({ label, options, className = '', ...props }) {
  const id = useId();

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg-muted">
        {label}
      </label>
      <select
        id={id}
        className={`h-11 w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg ${className}`}
        {...props}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
