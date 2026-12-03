import { useId, useState } from "react";
import { Eye, EyeOff } from "lucide-react";

// Labelled text input. Password inputs get a show/hide toggle.
export default function Input({ label, type = "text", className = "", ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium text-fg-muted">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          className={`h-11 w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-fg outline-offset-2 placeholder:text-fg-subtle focus-visible:outline-2 focus-visible:outline-brand-fg ${isPassword ? "pr-11" : ""} ${className}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 cursor-pointer items-center justify-center rounded-lg text-fg-muted outline-offset-2 hover:text-fg focus-visible:outline-2 focus-visible:outline-brand-fg"
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
    </div>
  );
}
