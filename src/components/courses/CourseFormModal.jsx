import { useEffect, useRef, useState } from 'react';
import Button from '../ui/button';
import Input from '../ui/input';
import Alert from '../ui/alert';
import { createCourse, updateCourse } from '../../api/courses/courses';

const STATUSES = ['draft', 'published', 'archived'];

// Same look as the Input component, for the textarea and select
const fieldClass =
  'w-full rounded-lg border border-line-strong bg-surface-2 px-3 text-sm text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg';
const labelClass = 'text-sm font-medium text-fg-muted';

// Mounted only while open. course === null means "create".
export default function CourseFormModal({ course, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const [title, setTitle] = useState(course?.title ?? '');
  const [description, setDescription] = useState(course?.description ?? '');
  const [durationMonths, setDurationMonths] = useState(course?.durationMonths ?? '');
  const [status, setStatus] = useState(course?.status ?? 'draft');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setError('');

    // Only the 4 fields the API accepts, with durationMonths as a number
    const payload = {
      title: title.trim(),
      description: description.trim(),
      durationMonths: Number(durationMonths),
      status,
    };

    try {
      if (course) await updateCourse(course._id, payload);
      else await createCourse(payload);
      onSaved();
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-labelledby="course-modal-title"
      className="m-auto w-full max-w-lg rounded-2xl border border-line bg-surface p-6 text-fg backdrop:bg-canvas/70"
    >
      <h2 id="course-modal-title" className="text-xl font-semibold">
        {course ? 'Edit course' : 'New course'}
      </h2>

      <form onSubmit={handleSubmit} className="mt-4 space-y-4">
        <Alert>{error}</Alert>

        <Input
          label="Title"
          name="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="course-description" className={labelClass}>Description</label>
          <textarea
            id="course-description"
            name="description"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            required
            className={`${fieldClass} py-2`}
          />
        </div>

        <Input
          label="Duration (months)"
          name="durationMonths"
          type="number"
          min={1}
          max={12}
          step={1}
          value={durationMonths}
          onChange={(e) => setDurationMonths(e.target.value)}
          required
        />

        <div className="flex flex-col gap-1.5">
          <label htmlFor="course-status" className={labelClass}>Status</label>
          <select
            id="course-status"
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className={`${fieldClass} h-11`}
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </form>
    </dialog>
  );
}
