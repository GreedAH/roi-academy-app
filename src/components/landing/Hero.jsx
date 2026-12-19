import { Link } from 'react-router-dom';
import { Image } from 'lucide-react';

export default function Hero() {
  return (
    <section id="home" className="scroll-mt-16 bg-gradient-to-br from-plum to-magenta">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
        <div>
          <h1 className="text-4xl font-bold leading-tight text-fg md:text-5xl">
            Learn skills that move your career
          </h1>
          <p className="mt-4 text-lg text-fg/80">
            Practical training in programming, design, marketing and security, with real projects.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#courses" className="rounded-lg bg-brand px-6 py-3 font-medium text-on-brand">
              Browse Courses
            </a>
            <Link to="/apply" className="rounded-lg border border-line px-6 py-3 font-medium text-fg">
              Apply Now
            </Link>
          </div>
        </div>

        <div
          role="img"
          aria-label="Hero image placeholder"
          className="flex aspect-video items-center justify-center rounded-2xl border border-line bg-surface-2"
        >
          <Image aria-hidden="true" className="h-10 w-10 text-fg/50" />
        </div>
      </div>
    </section>
  );
}
