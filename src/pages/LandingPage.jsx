import Navbar from '../components/landing/Navbar';
import Hero from '../components/landing/Hero';
import Testimonials from '../components/landing/Testimonials';
import CoursesCarousel from '../components/landing/CoursesCarousel';
import Footer from '../components/landing/Footer';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-fg">
      <Navbar />
      <main>
        <Hero />
        <Testimonials />
        <CoursesCarousel />
      </main>
      <Footer />
    </div>
  );
}
