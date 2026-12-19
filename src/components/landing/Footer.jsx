import { Link } from 'react-router-dom';
import { GraduationCap, AtSign, Mail, Phone } from 'lucide-react';

const links = [
  { label: 'Home', href: '#home' },
  { label: 'Courses', href: '#courses' },
  { label: 'Testimonials', href: '#testimonials' },
];

export default function Footer() {
  return (
    <footer id="contact" className="scroll-mt-16 border-t border-line bg-canvas">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 md:grid-cols-3">
        <div>
          <p className="flex items-center gap-2 font-semibold text-fg">
            <GraduationCap aria-hidden="true" className="h-6 w-6" /> ROI Academy
          </p>
          <p className="mt-2 text-sm text-fg/70">Skills that move your career.</p>
        </div>

        <div>
          <h2 className="font-semibold text-fg">Links</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {links.map((l) => (
              <li key={l.href}><Link to={`/${l.href}`} className="text-fg/70 hover:text-fg">{l.label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="font-semibold text-fg">Contact</h2>
          <ul className="mt-3 space-y-2 text-sm text-fg/70">
            <li className="flex items-center gap-2"><Mail aria-hidden="true" className="h-4 w-4" /> info@roiacademy.example</li>
            <li className="flex items-center gap-2"><Phone aria-hidden="true" className="h-4 w-4" /> +383 00 000 000</li>
            <li className="flex items-center gap-2"><AtSign aria-hidden="true" className="h-4 w-4" /> roiacademy (Instagram)</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-line py-4 text-center text-xs text-fg/70">© 2026 ROI Academy</p>
    </footer>
  );
}
