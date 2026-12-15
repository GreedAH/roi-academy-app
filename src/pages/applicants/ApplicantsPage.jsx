import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/select';
import Alert from '../../components/ui/alert';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import {
  getApplicants,
  getApplicantCourses,
  rejectApplicant,
  isConflictError,
} from '../../api/applicants/applicants';
import { formatDate } from '../../utils/groupDates';

const DEFAULT_STATUS = 'applied';

const STATUS_OPTIONS = [
  { value: 'applied', label: 'Applied' },
  { value: 'waiting', label: 'Waiting' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'completed', label: 'Completed' },
  { value: 'dropped', label: 'Dropped' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'all', label: 'All statuses' },
];

export default function ApplicantsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // All filters live in the URL: ?course=<id>&status=<status>&search=<text>
  // No "status" in the URL means the default, Applied.
  const course = searchParams.get('course') ?? '';
  const rawStatus = searchParams.get('status') ?? DEFAULT_STATUS;
  const status = STATUS_OPTIONS.some((option) => option.value === rawStatus) ? rawStatus : DEFAULT_STATUS;
  const search = searchParams.get('search') ?? '';

  const [reloadKey, setReloadKey] = useState(0);
  // One result object. "key" says which filters it belongs to, so loading is derived, not stored.
  const [result, setResult] = useState({ key: null, applicants: [], courses: [], error: '' });
  const [rejecting, setRejecting] = useState(null); // the row in the dialog
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }

  const key = `${course}|${status}|${reloadKey}`;
  const loading = result.key !== key;
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [applicants, courses] = await Promise.all([
          getApplicants({ course, status: status === 'all' ? '' : status }),
          getApplicantCourses(),
        ]);
        if (!cancelled) setResult({ key, applicants, courses: courses ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setResult({ key, applicants: [], courses: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [course, status, key]);

  // Course and status are new history entries (the back button restores them).
  // Typing in the search box replaces the entry, so back does not step through every letter.
  const setParam = (name, value, { replace = false, fallback = '' } = {}) => {
    setNotice(null);
    const next = new URLSearchParams(searchParams);
    if (value && value !== fallback) next.set(name, value);
    else next.delete(name);
    setSearchParams(next, { replace });
  };

  const clearFilters = () => setSearchParams({ status: 'all' });

  const courseOptions = [
    { value: '', label: 'All courses' },
    ...result.courses.map((c) => ({ value: c._id, label: c.title })),
  ];
  const courseTitle = (applicant) =>
    applicant.courseTitle || result.courses.find((c) => c._id === applicant.courseId)?.title || '-';

  // The search box filters the loaded rows by name or email
  const term = search.trim().toLowerCase();
  const visible = result.applicants.filter(
    (a) => !term || a.name.toLowerCase().includes(term) || a.email.toLowerCase().includes(term)
  );

  const filtersActive = Boolean(course || term || status !== 'all');

  const confirmReject = async () => {
    const target = rejecting;
    setNotice(null);
    try {
      await rejectApplicant(target.id);
      setNotice({ type: 'success', text: `${target.name} was rejected.` });
    } catch (err) {
      // Not "applied" any more: say so, refresh the list and close the dialog
      if (!isConflictError(err)) throw err; // the dialog shows other errors and stays open
      setNotice({
        type: 'error',
        text: `${target.name} was already rejected or assigned to a group. The list has been refreshed.`,
      });
    }
    reload();
  };

  return (
    <section aria-labelledby="applicants-heading" className="min-h-full">
      <div className="mb-6">
        <h1 id="applicants-heading" className="text-2xl font-semibold text-fg">Applicants</h1>
      </div>

      <div className="mb-4 grid gap-4 sm:grid-cols-2 lg:max-w-4xl lg:grid-cols-3">
        <Select
          label="Course"
          value={course}
          onChange={(e) => setParam('course', e.target.value)}
          options={courseOptions}
        />
        <Select
          label="Status"
          value={status}
          onChange={(e) => setParam('status', e.target.value, { fallback: DEFAULT_STATUS })}
          options={STATUS_OPTIONS}
        />
        <Input
          label="Search"
          type="search"
          value={search}
          onChange={(e) => setParam('search', e.target.value, { replace: true })}
          placeholder="Name or email"
        />
      </div>

      {notice?.type === 'success' && (
        <p role="status" className="mb-4 rounded-lg bg-success-soft px-4 py-3 text-sm text-success">
          {notice.text}
        </p>
      )}
      {notice?.type === 'error' && (
        <div className="mb-4">
          <Alert>{notice.text}</Alert>
        </div>
      )}

      {loading && <p className="text-fg-muted">Loading applicants...</p>}

      {!loading && result.error && (
        <div className="space-y-3">
          <Alert>{result.error}</Alert>
          <Button variant="secondary" onClick={reload}>Try again</Button>
        </div>
      )}

      {!loading && !result.error && visible.length === 0 && (
        <div className="rounded-2xl border border-line bg-surface p-8 text-center">
          <p className="text-fg">{filtersActive ? 'No results for these filters' : 'No applicants yet'}</p>
          {filtersActive && (
            <div className="mt-4">
              <Button variant="secondary" onClick={clearFilters}>Show all applicants</Button>
            </div>
          )}
        </div>
      )}

      {!loading && !result.error && visible.length > 0 && (
        <>
          <p className="mb-2 text-sm text-fg-muted" aria-live="polite">
            {visible.length} {visible.length === 1 ? 'applicant' : 'applicants'}
          </p>
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-fg-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Applicant</th>
                  <th scope="col" className="px-4 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-4 py-3 font-medium">Course</th>
                  <th scope="col" className="px-4 py-3 font-medium">Applied</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  <th scope="col" className="px-4 py-3 font-medium">Group</th>
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {visible.map((applicant) => (
                  <tr key={applicant.id} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3">
                      <span className="block text-fg">{applicant.name}</span>
                      <span className="block text-xs text-fg-muted">{applicant.email}</span>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-fg-muted">{applicant.phone || '-'}</td>
                    <td className="px-4 py-3 text-fg">{courseTitle(applicant)}</td>
                    <td className="whitespace-nowrap px-4 py-3 text-fg-muted">
                      {applicant.appliedAt ? formatDate(applicant.appliedAt) : '-'}
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={applicant.status} /></td>
                    <td className="px-4 py-3 text-fg">{applicant.groupName || '-'}</td>
                    <td className="px-4 py-3 text-right">
                      {applicant.status === 'applied' && (
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => {
                            setNotice(null);
                            setRejecting(applicant);
                          }}
                          aria-label={`Reject ${applicant.name}`}
                        >
                          Reject
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {rejecting && (
        <ConfirmDialog
          title="Reject this applicant?"
          message={`${rejecting.name} will be rejected for ${courseTitle(rejecting)}. The student is not notified: no emails are sent yet.`}
          confirmLabel="Reject"
          danger
          onConfirm={confirmReject}
          onClose={() => setRejecting(null)}
        />
      )}
    </section>
  );
}
