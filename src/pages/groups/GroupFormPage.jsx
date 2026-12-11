import { useEffect, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/select';
import Alert from '../../components/ui/alert';
import {
  createGroup,
  updateGroup,
  getGroup,
  getCourseList,
  getPublishedCourseList,
} from '../../api/groups/groups';
import { DAYS, formatDays, isLectureDay, toDateString } from '../../utils/groupDates';

const FIELDS = ['name', 'course', 'lecturer', 'startDate', 'lectureDays', 'capacity'];

// The API starts its message with the field name. Returns { [field or "form"]: message }.
function toErrors(message) {
  const field = FIELDS.find((name) => message.toLowerCase().startsWith(name.toLowerCase()));
  if (!field && message.toLowerCase().startsWith('course')) return { course: message };
  return { [field ?? 'form']: message };
}

// The form itself. Mounted after the data is loaded, so the fields start from props.
function GroupForm({ group, courses }) {
  const navigate = useNavigate();
  const isEdit = Boolean(group);

  const [name, setName] = useState(group?.name ?? '');
  const [course, setCourse] = useState(group?.course ?? '');
  const [lecturer, setLecturer] = useState(group?.lecturer ?? '');
  const [startDate, setStartDate] = useState(group ? toDateString(group.startDate) : '');
  const [lectureDays, setLectureDays] = useState(group?.lectureDays ?? []);
  const [capacity, setCapacity] = useState(group?.capacity ?? '');
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState({}); // one message per field, or "form"

  const clearError = (field) => setErrors((prev) => ({ ...prev, [field]: '' }));

  const toggleDay = (day) => {
    setLectureDays((prev) => (prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day]));
    clearError('lectureDays');
    clearError('startDate');
  };

  // Checks done in the browser. Returns an object of messages (empty when everything is fine).
  const validate = () => {
    const found = {};
    if (lectureDays.length !== 2) found.lectureDays = 'Choose exactly 2 lecture days';
    if (!startDate) found.startDate = 'Start date is required';
    else if (lectureDays.length === 2 && !isLectureDay(startDate, lectureDays)) {
      found.startDate = `Start date must be a ${formatDays(lectureDays).replace(', ', ' or ')}`;
    }
    const size = Number(capacity);
    if (!Number.isInteger(size) || size < 1) found.capacity = 'Capacity must be a whole number, 1 or more';
    else if (isEdit && size < group.seatsUsed) {
      found.capacity = `Capacity can't be below the ${group.seatsUsed} seats already used`;
    }
    return found;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;

    const found = validate();
    setErrors(found);
    if (Object.keys(found).length) return;

    setSaving(true);
    // Only the fields the API accepts
    const fields = {
      name: name.trim(),
      lecturer: lecturer.trim(),
      startDate,
      lectureDays,
      capacity: Number(capacity),
    };

    try {
      if (isEdit) {
        await updateGroup(group._id, fields);
        navigate(`/groups/${group._id}`);
      } else {
        const created = await createGroup({ ...fields, course });
        navigate(`/groups/${created._id}`);
      }
    } catch (err) {
      setErrors(toErrors(err.message));
      setSaving(false);
    }
  };

  const courseOptions = [
    { value: '', label: 'Select a course' },
    ...courses.map((c) => ({ value: c._id, label: c.title })),
  ];

  return (
    <form onSubmit={handleSubmit} className="max-w-xl space-y-4 rounded-2xl border border-line bg-surface p-6">
      <Alert>{errors.form}</Alert>

      <div className="space-y-1.5">
        <Input
          label="Name"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            clearError('name');
          }}
          required
        />
        <Alert>{errors.name}</Alert>
      </div>

      <div className="space-y-1.5">
        <Select
          label="Course"
          name="course"
          value={course}
          onChange={(e) => {
            setCourse(e.target.value);
            clearError('course');
          }}
          options={courseOptions}
          disabled={isEdit}
          required
        />
        <Alert>{errors.course}</Alert>
      </div>

      <div className="space-y-1.5">
        <Input
          label="Lecturer"
          name="lecturer"
          value={lecturer}
          onChange={(e) => {
            setLecturer(e.target.value);
            clearError('lecturer');
          }}
          required
        />
        <Alert>{errors.lecturer}</Alert>
      </div>

      <fieldset className="space-y-1.5">
        <legend className="text-sm font-medium text-fg-muted">Lecture days (choose 2)</legend>
        <div className="flex flex-wrap gap-4 pt-1">
          {DAYS.map((day) => (
            <label key={day.value} className="flex items-center gap-2 text-sm text-fg">
              <input
                type="checkbox"
                checked={lectureDays.includes(day.value)}
                onChange={() => toggleDay(day.value)}
                className="size-4 accent-brand"
              />
              {day.label}
            </label>
          ))}
        </div>
        <Alert>{errors.lectureDays}</Alert>
      </fieldset>

      <div className="space-y-1.5">
        <Input
          label="Start date"
          name="startDate"
          type="date"
          value={startDate}
          onChange={(e) => {
            setStartDate(e.target.value);
            clearError('startDate');
          }}
          required
        />
        <Alert>{errors.startDate}</Alert>
      </div>

      <div className="space-y-1.5">
        <Input
          label="Capacity"
          name="capacity"
          type="number"
          min={isEdit ? Math.max(1, group.seatsUsed) : 1}
          step={1}
          value={capacity}
          onChange={(e) => {
            setCapacity(e.target.value);
            clearError('capacity');
          }}
          required
        />
        <Alert>{errors.capacity}</Alert>
      </div>

      <p className="text-sm text-fg-subtle">The end date is calculated from the course duration.</p>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="secondary" onClick={() => navigate(isEdit ? `/groups/${group._id}` : '/groups')}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>{saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create group'}</Button>
      </div>
    </form>
  );
}

// Loads what the form needs, then shows it
export default function GroupFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const [state, setState] = useState({ key: null, group: null, courses: [], error: '' });
  const key = id ?? 'new';

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        // Create: published courses. Edit: all courses (the select is disabled, it only shows the title)
        const [group, courses] = await Promise.all([
          isEdit ? getGroup(id) : Promise.resolve(null),
          isEdit ? getCourseList() : getPublishedCourseList(),
        ]);
        if (!cancelled) setState({ key, group, courses: courses ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setState({ key, group: null, courses: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, isEdit, key]);

  const loading = state.key !== key;

  // A started group can't be edited
  if (!loading && state.group && state.group.status !== 'waiting') {
    return <Navigate to={`/groups/${id}`} replace />;
  }

  return (
    <section aria-labelledby="group-form-heading" className="min-h-full">
      <h1 id="group-form-heading" className="mb-6 text-2xl font-semibold text-fg">
        {isEdit ? 'Edit group' : 'New group'}
      </h1>

      {loading && <p className="text-fg-muted">Loading...</p>}
      {!loading && state.error && <Alert>{state.error}</Alert>}
      {!loading && !state.error && <GroupForm key={key} group={state.group} courses={state.courses} />}
    </section>
  );
}
