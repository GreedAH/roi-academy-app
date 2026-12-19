import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Select from '../../components/ui/select';
import Alert from '../../components/ui/alert';
import StatusBadge from '../../components/ui/StatusBadge';
import { getGroups, getCourseList } from '../../api/groups/groups';
import { formatDate, formatDays } from '../../utils/groupDates';

const STATUS_OPTIONS = [
  { value: '', label: 'All statuses' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
];

export default function GroupsPage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const course = searchParams.get('course') ?? '';
  const status = searchParams.get('status') ?? '';

  // One result object. "key" says which filters it belongs to, so loading is derived, not stored.
  const [result, setResult] = useState({ key: null, groups: [], courses: [], error: '' });
  const key = `${course}|${status}`;
  const loading = result.key !== key;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [groups, courses] = await Promise.all([getGroups({ course, status }), getCourseList()]);
        if (!cancelled) setResult({ key, groups: groups ?? [], courses: courses ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setResult({ key, groups: [], courses: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [course, status, key]);

  const setFilter = (name) => (e) => {
    const next = new URLSearchParams(searchParams);
    if (e.target.value) next.set(name, e.target.value);
    else next.delete(name);
    setSearchParams(next);
  };

  const courseOptions = [
    { value: '', label: 'All courses' },
    ...result.courses.map((c) => ({ value: c._id, label: c.title })),
  ];
  const courseTitle = (id) => result.courses.find((c) => c._id === id)?.title ?? '-';

  return (
    <section aria-labelledby="groups-heading" className="min-h-full">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 id="groups-heading" className="text-2xl font-semibold text-fg">Groups</h1>
        <Button onClick={() => navigate('/groups/new')}>New group</Button>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:max-w-xl">
        <Select label="Course" value={course} onChange={setFilter('course')} options={courseOptions} />
        <Select label="Status" value={status} onChange={setFilter('status')} options={STATUS_OPTIONS} />
      </div>

      {loading && <p className="text-fg-muted">Loading groups...</p>}

      {!loading && result.error && <Alert>{result.error}</Alert>}

      {!loading && !result.error && result.groups.length === 0 && (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="text-fg">{course || status ? 'No groups match these filters' : 'No groups yet'}</p>
          {!course && !status && (
            <div className="mt-4">
              <Button onClick={() => navigate('/groups/new')}>New group</Button>
            </div>
          )}
        </div>
      )}

      {!loading && !result.error && result.groups.length > 0 && (
        <div className="relative overflow-x-auto rounded-2xl border border-line bg-surface">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-line text-fg-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Name</th>
                <th scope="col" className="px-4 py-3 font-medium">Course</th>
                <th scope="col" className="px-4 py-3 font-medium">Lecturer</th>
                <th scope="col" className="px-4 py-3 font-medium">Dates</th>
                <th scope="col" className="px-4 py-3 font-medium">Days</th>
                <th scope="col" className="px-4 py-3 font-medium">Seats</th>
                <th scope="col" className="px-4 py-3 font-medium">Status</th>
                <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Open</span></th>
              </tr>
            </thead>
            <tbody>
              {result.groups.map((group) => (
                <tr key={group._id} className="border-b border-line last:border-b-0">
                  <td className="px-4 py-3 text-fg">{group.name}</td>
                  <td className="px-4 py-3 text-fg">{courseTitle(group.course)}</td>
                  <td className="px-4 py-3 text-fg">{group.lecturer}</td>
                  <td className="whitespace-nowrap px-4 py-3 text-fg-muted">
                    {formatDate(group.startDate)} - {formatDate(group.endDate)}
                  </td>
                  <td className="px-4 py-3 text-fg-muted">{formatDays(group.lectureDays)}</td>
                  <td className="px-4 py-3 text-fg">{group.seatsUsed}/{group.capacity}</td>
                  <td className="px-4 py-3"><StatusBadge status={group.status} /></td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      to={`/groups/${group._id}`}
                      className="text-fg underline outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg"
                    >
                      Open<span className="sr-only"> {group.name}</span>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
