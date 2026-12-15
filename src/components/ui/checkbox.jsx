import { useId } from "react";

// Checkbox with an optional visible label.
// Without a label, pass aria-label so screen readers can name it.
export default function Checkbox({ label, className = "", ...props }) {
  const id = useId();

  return (
    <div className="flex items-center gap-2">
      <input
        id={id}
        type="checkbox"
        className={`size-4 cursor-pointer accent-brand outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg disabled:cursor-not-allowed ${className}`}
        {...props}
      />
      {label && (
        <label htmlFor={id} className="cursor-pointer text-sm text-fg">
          {label}
        </label>
      )}
    </div>
  );
}
