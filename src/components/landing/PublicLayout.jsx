import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

// Shared frame of the visitor pages. Scrolls to the section in the URL (/#courses), otherwise to the top.
export default function PublicLayout({ children }) {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    const section = hash && document.getElementById(hash.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, hash, key]);

  return (
    <div className="flex min-h-screen flex-col bg-canvas text-fg">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
