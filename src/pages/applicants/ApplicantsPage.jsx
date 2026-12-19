import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Input from '../../components/ui/input';
import Select from '../../components/ui/select';
import Alert from '../../components/ui/alert';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import {
  PAGE_SIZE,
  getApplicants,
  getApplicantCourses,
  rejectEnrollment,
  isConflictError,
} from '../../api/enrollments/enrollments';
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

  // All filters live in the URL: ?course=<id>&status=<status>&search=<text>&page=<number>
  // No "status" in the URL means the default, Applied.
  const course = searchParams.get('course') ?? '';
  const rawStatus = searchParams.get('status') ?? DEFAULT_STATUS;
  const status = STATUS_OPTIONS.some((option) => option.value === rawStatus) ? rawStatus : DEFAULT_STATUS;
  const search = searchParams.get('search') ?? '';
  const pageNumber = Number(searchParams.get('page'));
  const page = Number.isInteger(pageNumber) && pageNumber >= 1 ? pageNumber : 1;

  const [reloadKey, setReloadKey] = useState(0);
  // One result object. "key" says which filters it belongs to, so loading is derived, not stored.
  const [result, setResult] = useState({ key: null, applicants: [], total: 0, courses: [], error: '' });
  // What is typed in the search box. It goes to the URL after a short pause.
  const [searchText, setSearchText] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  if (search !== lastSearch) {
    // The URL changed (back button, "Show all applicants"): show it in the box
    setLastSearch(search);
    setSearchText(search);
  }
  const [rejecting, setRejecting] = useState(null); // the row in the dialog
  const [notice, setNotice] = useState(null); // { type: 'success' | 'error', text }

  const term = search.trim();
  const key = `${course}|${status}|${term}|${page}|${reloadKey}`;
  const loading = result.key !== key;
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [{ applicants, total }, courses] = await Promise.all([
          getApplicants({ course, status: status === 'all' ? '' : status, q: term, page }),
          getApplicantCourses(),
        ]);
        if (!cancelled) setResult({ key, applicants, total, courses: courses ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setResult({ key, applicants: [], total: 0, courses: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [course, status, term, page, key]);

  // Typing in the search box: wait for a short pause, then put the text in the URL.
  // The URL entry is replaced, so the back button does not step through every letter.
  useEffect(() => {
    if (searchText === search) return undefined;
    const timer = setTimeout(() => {
      setSearchParams(
        (current) => {
          const next = new URLSearchParams(current);
          if (searchText) next.set('search', searchText);
          else next.delete('search');
          next.delete('page');
          return next;
        },
        { replace: true }
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText, search, setSearchParams]);

  // Course, status and page are new history entries (the back button restores them).
  // Any filter change goes back to page 1.
  const setParam = (name, value, { fallback = '' } = {}) => {
    setNotice(null);
    const next = new URLSearchParams(searchParams);
    if (value && value !== fallback) next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const clearFilters = () => setSearchParams({ status: 'all' });

  const courseOptions = [
    { value: '', label: 'All courses' },
    ...result.courses.map((c) => ({ value: c._id, label: c.title })),
  ];
  const courseTitle = (applicant) => applicant.courseTitle || '-';

  const visible = result.applicants;
  const totalPages = Math.max(1, Math.ceil(result.total / PAGE_SIZE));
  const filtersActive = Boolean(course || term || status !== 'all');

  const confirmReject = async () => {
    const target = rejecting;
    setNotice(null);
    try {
      await rejectEnrollment(target.id);
      setNotice({ type: 'success', text: `${target.name} was rejected.` });
      // The last row of a page is gone: go one page back
      if (visible.length === 1 && page > 1) setParam('page', String(page - 1));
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
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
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
          {page > 1 && (
            <div className="mt-4">
              <Button variant="secondary" onClick={() => setParam('page', '')}>Go to the first page</Button>
            </div>
          )}
          {page === 1 && filtersActive && (
            <div className="mt-4">
              <Button variant="secondary" onClick={clearFilters}>Show all applicants</Button>
            </div>
          )}
        </div>
      )}

      {!loading && !result.error && visible.length > 0 && (
        <>
          <p className="mb-2 text-sm text-fg-muted" aria-live="polite">
            {result.total} {result.total === 1 ? 'applicant' : 'applicants'}
          </p>
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-surface">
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
          {totalPages > 1 && (
            <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3">
              <Button
                variant="secondary"
                size="sm"
                disabled={page <= 1}
                onClick={() => setParam('page', String(page - 1))}
              >
                Previous
              </Button>
              <span className="text-sm text-fg-muted">
                Page {page} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setParam('page', String(page + 1))}
              >
                Next
              </Button>
            </nav>
          )}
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
