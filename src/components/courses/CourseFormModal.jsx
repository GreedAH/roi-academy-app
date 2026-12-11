import { useEffect, useRef, useState } from 'react';
import Button from '../ui/button';
import Input from '../ui/input';
import Textarea from '../ui/textarea';
import Select from '../ui/select';
import Alert from '../ui/alert';
import { createCourse, updateCourse } from '../../api/courses/courses';

const FIELDS = ['title', 'description', 'durationMonths', 'status'];
const STATUS_OPTIONS = ['draft', 'published', 'archived'].map((s) => ({ value: s, label: s }));

// The API starts its message with the field name, e.g. "durationMonths must be a whole number from 1 to 12".
// Returns an object with one message per field, or under "form" when no field matches.
function toErrors(message) {
  const field = FIELDS.find((name) => message.startsWith(name));
  return { [field ?? 'form']: message };
}

// Mounted only while open. course === null means "create".
export default function CourseFormModal({ course, onClose, onSaved }) {
  const dialogRef = useRef(null);
  const [title, setTitle] = useState(course?.title ?? '');
  const [description, setDescription] = useState(course?.description ?? '');
  const [durationMonths, setDurationMonths] = useState(course?.durationMonths ?? '');
  const [status, setStatus] = useState(course?.status ?? 'draft');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({}); // { title, description, durationMonths, status, form }

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // Updates a field and clears its own error
  const handleChange = (name, setValue) => (e) => {
    setValue(e.target.value);
    setErrors((prev) => ({ ...prev, [name]: '' }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setErrors({});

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
      setErrors(toErrors(err.message));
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
        <Alert>{errors.form}</Alert>

        <div className="space-y-1.5">
          <Input
            label="Title"
            name="title"
            value={title}
            onChange={handleChange('title', setTitle)}
            required
          />
          <Alert>{errors.title}</Alert>
        </div>

        <div className="space-y-1.5">
          <Textarea
            label="Description"
            name="description"
            rows={4}
            value={description}
            onChange={handleChange('description', setDescription)}
            required
          />
          <Alert>{errors.description}</Alert>
        </div>

        <div className="space-y-1.5">
          <Input
            label="Duration (months)"
            name="durationMonths"
            type="number"
            min={1}
            max={12}
            step={1}
            value={durationMonths}
            onChange={handleChange('durationMonths', setDurationMonths)}
            required
          />
          <Alert>{errors.durationMonths}</Alert>
        </div>

        <div className="space-y-1.5">
          <Select
            label="Status"
            name="status"
            value={status}
            onChange={handleChange('status', setStatus)}
            options={STATUS_OPTIONS}
          />
          <Alert>{errors.status}</Alert>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button variant="secondary" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
        </div>
      </form>
    </dialog>
  );
}