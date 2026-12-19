import PublicLayout from '../components/landing/PublicLayout';
import Hero from '../components/landing/Hero';
import Testimonials from '../components/landing/Testimonials';
import CoursesCarousel from '../components/landing/CoursesCarousel';

export default function LandingPage() {
  return (
    <PublicLayout>
      <Hero />
      <Testimonials />
      <CoursesCarousel />
    </PublicLayout>
  );
}
