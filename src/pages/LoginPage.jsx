import LoginForm from "../components/loginForm";

// Placeholder wordmark until ROI Academy provides the white SVG logo.
const Logo = () => (
  <span className="text-3xl font-semibold tracking-tight text-fg">
    ROI <span className="text-brand-fg">Academy</span>
  </span>
);

export default function LoginPage() {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <aside className="hidden items-center justify-center border-r border-line bg-surface lg:flex">
        <Logo />
      </aside>

      <main className="flex flex-col items-center justify-center gap-10 px-6 py-12">
        <div className="lg:hidden">
          <Logo />
        </div>
        <LoginForm />
      </main>
    </div>
  );
}
