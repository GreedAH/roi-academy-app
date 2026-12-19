import { Link } from 'react-router-dom';

// Shown for any URL that does not match a route. Netlify serves index.html for every path,
// so the app has to show this page itself.
export default function NotFoundPage() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 bg-canvas px-4 text-center text-fg">
      <p className="text-sm font-medium text-brand-fg">404</p>
      <h1 className="text-3xl font-semibold">Page not found</h1>
      <p className="max-w-md text-fg-muted">The page you are looking for does not exist or was moved.</p>
      <Link to="/" className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-on-brand hover:bg-brand-hover">
        Back to home
      </Link>
    </main>
  );
}
