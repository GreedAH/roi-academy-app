const variants = {
  primary: "bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-press",
  secondary: "bg-surface-2 text-fg border border-line-strong hover:bg-line",
  ghost: "text-fg hover:bg-surface-2",
};

// "auto" leaves height, padding, gap and alignment to the caller's className
// (e.g. menu items or the profile trigger), so nothing has to fight the defaults.
const sizes = {
  md: "h-11 justify-center gap-2 px-4",
  icon: "size-10 justify-center",
  auto: "",
};

export default function Button({ variant = "primary", size = "md", type = "button", className = "", ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex cursor-pointer items-center rounded-lg text-sm font-medium transition-colors outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg disabled:cursor-not-allowed disabled:opacity-60 ${variants[variant]} ${sizes[size]} ${className}`}
      {...props}
    />
  );
}
