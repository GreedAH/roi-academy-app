import { useEffect, useState } from 'react';
import Button from '../components/ui/button';
import Alert from '../components/ui/alert';
import CourseFormModal from '../components/courses/CourseFormModal';
import { getAllCourses } from '../api/courses/courses';

const badgeStyles = {
  draft: 'bg-surface-2 text-fg-muted',
  published: 'bg-success-soft text-success',
  archived: 'bg-surface-2 text-fg-subtle',
};

function StatusBadge({ status }) {
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${badgeStyles[status] ?? badgeStyles.draft}`}>
      {status}
    </span>
  );
}

export default function CoursesPage() {
  const [courses, setCourses] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [modal, setModal] = useState(null); // null | { course: object | null }

    useEffect(() => {
    let cancelled = false;

    async function loadCourses() {
      try {
        const data = await getAllCourses();
        if (cancelled) return;
        setCourses(data ?? []);
        setStatus('ready');
      } catch (err) {
        if (cancelled) return;
        setError(err.message);
        setStatus('error');
      }
    }

    loadCourses();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const openCreate = () => setModal({ course: null });
  const openEdit = (course) => setModal({ course });
  const closeModal = () => setModal(null);
  const handleSaved = () => {
    setModal(null);
    setReloadKey((k) => k + 1);
  };

  return (
    <section aria-labelledby="courses-heading" className="min-h-full">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 id="courses-heading" className="text-2xl font-semibold text-fg">Courses</h1>
        <Button onClick={openCreate}>New course</Button>
      </div>

      <div>
        {status === 'loading' && <p className="text-fg-muted">Loading courses...</p>}

        {status === 'error' && <Alert>{error}</Alert>}

        {status === 'ready' && courses.length === 0 && (
          <div className="rounded-2xl border border-line bg-surface p-8 text-center">
            <p className="text-fg">No courses yet</p>
            <div className="mt-4">
              <Button onClick={openCreate}>New course</Button>
            </div>
          </div>
        )}

        {status === 'ready' && courses.length > 0 && (
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-fg-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Title</th>
                  <th scope="col" className="px-4 py-3 font-medium">Duration</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Created</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {courses.map((course) => (
                  <tr key={course._id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 text-fg">{course.title}</td>
                    <td className="px-4 py-3 text-fg">{course.durationMonths} months</td>
                    <td className="px-4 py-3"><StatusBadge status={course.status} /></td>
                    <td className="px-4 py-3 text-fg-muted">
                      {new Date(course.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="secondary" onClick={() => openEdit(course)}>Edit</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modal && (
        <CourseFormModal course={modal.course} onClose={closeModal} onSaved={handleSaved} />
      )}
    </section>
  );
}