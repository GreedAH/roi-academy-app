const variants = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-press",
  secondary: "bg-surface-2 text-fg border border-line-strong hover:bg-line",
  danger: "bg-danger-soft text-danger hover:opacity-80",
  success: "bg-success-soft text-success hover:opacity-80",
  subtle: "bg-surface text-fg-subtle hover:bg-surface-2",
};

const sizes = {
  md: "h-11 px-4 text-sm",
  sm: "h-9 px-2 text-sm",
};

export default function Button({ variant = "primary", size = "md", type = "button", className = "", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg font-medium transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg disabled:cursor-not-allowed disabled:opacity-60 ${sizes[size]} ${variants[variant]} ${className}`}
      {...props}
    />
  );
}
