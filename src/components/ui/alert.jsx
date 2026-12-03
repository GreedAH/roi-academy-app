import { CircleAlert } from "lucide-react";

// Inline error message. Renders nothing when there is no message.
export default function Alert({ children, className = "" }) {
  if (!children) return null;

  return (
    <p role="alert" className={`flex items-center gap-2 rounded-lg bg-danger-soft px-3 py-2.5 text-sm text-danger ${className}`}>
      <CircleAlert size={18} className="shrink-0" />
      {children}
    </p>
  );
}
