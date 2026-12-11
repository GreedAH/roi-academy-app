import { useEffect, useState } from 'react';
import Button from '../ui/button';
import Alert from '../ui/alert';
import { assignStudents } from '../../api/groups/groups';
import { getEnrollments } from '../../api/enrollments/enrollments';
import { formatDate } from '../../utils/groupDates';

// Lists the applicants of the group's course and assigns the selected ones.
// group: { _id, course, capacity }. seatsUsed comes from the group view.
export default function AssignStudents({ group, seatsUsed, refreshKey = 0, onAssigned }) {
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, applicants: [], error: '' });
  const [selected, setSelected] = useState([]); // enrollment ids
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const key = `${group.course}|${reloadKey}|${refreshKey}`;
  const loading = result.key !== key;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const data = await getEnrollments({ course: group.course, status: 'applied' });
        if (!cancelled) setResult({ key, applicants: data ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setResult({ key, applicants: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [group.course, key]);

  const seatsLeft = Math.max(0, group.capacity - seatsUsed);
  const full = selected.length >= seatsLeft;

  const toggle = (id) => {
    setError('');
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleAssign = async () => {
    if (saving || selected.length === 0) return;
    setSaving(true);
    setError('');
    try {
      await assignStudents(group._id, selected);
      setSelected([]);
      setReloadKey((k) => k + 1);
      onAssigned();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // The applicants endpoint may send the student inside "user" or directly on the enrollment
  const studentOf = (enrollment) => enrollment.user ?? enrollment;

  return (
    <section aria-labelledby="assign-heading" className="rounded-2xl border border-line bg-surface p-4">
      <h2 id="assign-heading" className="text-lg font-semibold text-fg">Add students</h2>

      {loading && <p className="mt-3 text-fg-muted">Loading applicants...</p>}
      {!loading && result.error && <div className="mt-3"><Alert>{result.error}</Alert></div>}

      {!loading && !result.error && result.applicants.length === 0 && (
        <p className="mt-3 text-fg-muted">No applicants for this course yet.</p>
      )}

      {!loading && !result.error && result.applicants.length > 0 && (
        <>
          <p className="mt-3 text-sm text-fg-muted" aria-live="polite">
            {selected.length} selected, {seatsLeft} seats left
          </p>

          <div className="mt-2 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-fg-muted">
                <tr>
                  <th scope="col" className="px-3 py-2"><span className="sr-only">Select</span></th>
                  <th scope="col" className="px-3 py-2 font-medium">Name</th>
                  <th scope="col" className="px-3 py-2 font-medium">Email</th>
                  <th scope="col" className="px-3 py-2 font-medium">Phone</th>
                  <th scope="col" className="px-3 py-2 font-medium">Applied</th>
                </tr>
              </thead>
              <tbody>
                {result.applicants.map((enrollment) => {
                  const student = studentOf(enrollment);
                  const checked = selected.includes(enrollment._id);
                  const name = `${student.firstName} ${student.lastName}`;
                  return (
                    <tr key={enrollment._id} className="border-b border-line last:border-b-0">
                      <td className="px-3 py-2">
                        <input
                          type="checkbox"
                          checked={checked}
                          disabled={!checked && full}
                          onChange={() => toggle(enrollment._id)}
                          aria-label={`Select ${name}`}
                          className="size-4 accent-brand"
                        />
                      </td>
                      <td className="px-3 py-2 text-fg">{name}</td>
                      <td className="px-3 py-2 text-fg-muted">{student.email}</td>
                      <td className="px-3 py-2 text-fg-muted">{student.phoneNumber}</td>
                      <td className="whitespace-nowrap px-3 py-2 text-fg-muted">
                        {enrollment.createdAt ? formatDate(enrollment.createdAt) : '-'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-3 space-y-3">
            <Alert>{error}</Alert>
            <Button onClick={handleAssign} disabled={saving || selected.length === 0}>
              {saving ? 'Adding...' : 'Assign selected'}
            </Button>
          </div>
        </>
      )}
    </section>
  );
}
