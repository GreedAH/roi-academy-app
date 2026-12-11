// Temporary route content. Replace with the real page when your teammate builds it.
export default function LayoutPlaceholderPage({ title }) {
  return (
    <section aria-labelledby="placeholder-heading" className="min-h-full">
      <h1 id="placeholder-heading" className="mb-6 text-2xl font-semibold text-fg">
        {title}
      </h1>
      <div className="flex min-h-96 items-center justify-center rounded-2xl border border-line bg-surface p-6 text-center">
        <div>
          <p className="text-lg font-semibold text-fg">{title}</p>
          <p className="mt-2 text-sm text-fg-muted">Page content coming soon.</p>
        </div>
      </div>
    </section>
  );
}
