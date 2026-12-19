import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GraduationCap, Menu, X } from 'lucide-react';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Testimonials', href: '#testimonials' },
  { label: 'Contact', href: '#contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-canvas">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4" aria-label="Main">
        <Link to="/#home" className="flex items-center gap-2 font-semibold">
          <GraduationCap aria-hidden="true" className="h-6 w-6" />
          ROI Academy
        </Link>

        <ul className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <li key={l.href}>
              <Link to={`/${l.href}`} className="text-fg/80 hover:text-fg">{l.label}</Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <Link to="/apply" className="rounded-lg bg-brand px-4 py-2 text-sm font-medium text-on-brand">
            Apply Now
          </Link>
          <button
            type="button"
            className="rounded-lg border border-line p-2 md:hidden"
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <ul className="border-t border-line bg-surface px-4 py-2 md:hidden">
          {links.map((l) => (
            <li key={l.href}>
              <Link to={`/${l.href}`} onClick={close} className="block py-3 text-fg">{l.label}</Link>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
