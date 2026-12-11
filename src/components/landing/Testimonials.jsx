import { testimonials } from '../../data/testimonials';

const initials = (name) =>
  name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

export default function Testimonials() {
  return (
    <section id="testimonials" className="scroll-mt-16 bg-canvas py-16">
      <div className="mx-auto max-w-6xl px-4">
        <h2 className="text-center text-3xl font-bold text-fg">What our students say</h2>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id} className="rounded-2xl border border-line bg-surface p-6">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-2 font-semibold text-fg"
                >
                  {initials(t.name)}
                </span>
                <div>
                  <p className="font-semibold text-fg">{t.name}</p>
                  <p className="text-sm text-fg/70">{t.course}</p>
                </div>
              </div>
              <blockquote className="mt-4 text-fg/80">“{t.quote}”</blockquote>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
