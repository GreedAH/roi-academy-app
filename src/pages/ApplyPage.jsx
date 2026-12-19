import { useEffect, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import PublicLayout from '../components/landing/PublicLayout';
import Alert from '../components/ui/alert';
import Button from '../components/ui/button';
import Checkbox from '../components/ui/checkbox';
import Input from '../components/ui/input';
import Select from '../components/ui/select';
import { applyForCourse } from '../api/apply/apply';
import { getCourses } from '../api/courses/courses';

const EMPTY = { firstName: '', lastName: '', email: '', phoneNumber: '', consent: false, website: '' };

// initialCourseId comes from /courses/:id/apply. It is empty on /apply, where the visitor picks a course.
function ApplyForm({ initialCourseId = '' }) {
  const [courses, setCourses] = useState(null);
  const [courseId, setCourseId] = useState(initialCourseId);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getCourses()
      .then((data) => {
        if (!cancelled) setCourses(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const field = (name) => ({
    value: form[name],
    onChange: (e) => setForm((prev) => ({ ...prev, [name]: e.target.value })),
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    try {
      await applyForCourse({ courseId, ...form });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <div role="status">
        <h1 className="text-2xl font-bold">Application received</h1>
        <p className="mt-2 text-fg-muted">We will contact you soon.</p>
        <Link to="/" className="mt-6 inline-block text-brand-fg hover:underline">Back to home</Link>
      </div>
    );
  }

  if (!courses) {
    return error ? <Alert>{error}</Alert> : <p role="status" className="text-fg-muted">Loading...</p>;
  }

  const course = courses.find((c) => c.id === courseId);

  if (initialCourseId && !courses.some((c) => c.id === initialCourseId)) {
    return (
      <>
        <Alert>Course not found</Alert>
        <Link to="/#courses" className="mt-6 inline-block text-brand-fg hover:underline">Back to courses</Link>
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <h1 className="text-2xl font-bold">{course ? `Apply for ${course.title}` : 'Apply for a course'}</h1>

      <Select
        label="Course"
        required
        value={courseId}
        onChange={(e) => setCourseId(e.target.value)}
        options={[{ value: '', label: 'Choose a course' }, ...courses.map((c) => ({ value: c.id, label: c.title }))]}
      />
      <Input label="First name" required maxLength={50} autoComplete="given-name" {...field('firstName')} />
      <Input label="Last name" required maxLength={50} autoComplete="family-name" {...field('lastName')} />
      <Input label="Email" type="email" required maxLength={254} autoComplete="email" {...field('email')} />
      <Input label="Phone number" type="tel" required maxLength={30} autoComplete="tel" {...field('phoneNumber')} />

      {/* Honeypot: hidden from people, bots tend to fill it */}
      <div className="sr-only" aria-hidden="true">
        <input name="website" tabIndex={-1} autoComplete="off" {...field('website')} />
      </div>

      <Checkbox
        label="I agree that ROI Academy can use my data to contact me about this course."
        required
        checked={form.consent}
        onChange={(e) => setForm((prev) => ({ ...prev, consent: e.target.checked }))}
      />

      <Alert>{error}</Alert>
      <Button type="submit" disabled={sending}>{sending ? 'Sending...' : 'Send application'}</Button>
    </form>
  );
}

export default function ApplyPage() {
  const { id } = useParams();
  const { key } = useLocation();

  return (
    <PublicLayout>
      <div className="mx-auto max-w-lg px-4 py-12">
        {/* key: every visit starts with a fresh form */}
        <ApplyForm key={key} initialCourseId={id} />
      </div>
    </PublicLayout>
  );
}
