import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PublicLayout from '../components/landing/PublicLayout';
import Alert from '../components/ui/alert';
import { getCourse } from '../api/courses/courses';

function CourseDetails({ id }) {
  const [state, setState] = useState({ loading: true, course: null, error: '' });

  useEffect(() => {
    let cancelled = false;
    getCourse(id)
      .then((course) => {
        if (!cancelled) setState({ loading: false, course, error: '' });
      })
      .catch((err) => {
        // 400 = malformed id, 404 = missing or not published
        const error = err.status === 400 || err.status === 404 ? 'Course not found' : err.message;
        if (!cancelled) setState({ loading: false, course: null, error });
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  const { loading, course, error } = state;

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <Link to="/#courses" className="text-sm text-brand-fg hover:underline">Back to courses</Link>

      {loading && <p role="status" className="mt-6 text-fg-muted">Loading course...</p>}
      <Alert className="mt-6">{error}</Alert>

      {course && (
        <article className="mt-6 rounded-2xl border border-line bg-surface p-6">
          <h1 className="text-3xl font-bold">{course.title}</h1>
          <p className="mt-3 inline-block rounded-full border border-line bg-surface-2 px-3 py-1 text-xs">
            {course.durationMonths} months
          </p>
          <p className="mt-4 whitespace-pre-line text-fg-muted">{course.description}</p>
          <Link
            to={`/courses/${course.id}/apply`}
            className="mt-8 inline-flex h-11 items-center justify-center rounded-lg bg-brand px-6 text-sm font-medium text-on-brand hover:bg-brand-hover"
          >
            Apply
          </Link>
        </article>
      )}
    </div>
  );
}

export default function CourseDetailsPage() {
  const { id } = useParams();

  return (
    <PublicLayout>
      <CourseDetails key={id} id={id} />
    </PublicLayout>
  );
}
