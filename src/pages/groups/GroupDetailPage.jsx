import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import Button from '../../components/ui/button';
import Alert from '../../components/ui/alert';
import StatusBadge from '../../components/ui/StatusBadge';
import ConfirmDialog from '../../components/ui/ConfirmDialog';
import AssignStudents from '../../components/groups/AssignStudents';
import AttendanceGrid from '../../components/groups/AttendanceGrid';
import CertificateDownload from '../../components/certificates/CertificateDownload';
import { getGroup, deleteGroup, startGroup, completeGroup, getCourseList } from '../../api/groups/groups';
import { unassignEnrollment, dropEnrollment } from '../../api/enrollments/enrollments';
import { formatDate, formatDays, toDateString, todayString } from '../../utils/groupDates';

// Yellow accent for the reminder banner
const BANNER_STYLE = 'rounded-lg bg-warning-soft px-4 py-3 text-sm font-medium text-warning';

export default function GroupDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [reloadKey, setReloadKey] = useState(0);
  const [result, setResult] = useState({ key: null, group: null, courses: [], error: '' });
  const [dialog, setDialog] = useState(null); // null | { kind: 'delete' | 'start' | 'complete' | 'drop', row? }
  const [busyId, setBusyId] = useState('');
  const [actionError, setActionError] = useState('');

  const key = `${id}|${reloadKey}`;
  // Keep showing the old data while a reload runs, so the grid does not flash away
  const hasData = result.group && result.group._id === id;
  const loading = result.key !== key && !hasData;
  const reload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [group, courses] = await Promise.all([getGroup(id), getCourseList()]);
        if (!cancelled) setResult({ key, group, courses: courses ?? [], error: '' });
      } catch (err) {
        if (!cancelled) setResult({ key, group: null, courses: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, key]);

  if (loading) return <p className="text-fg-muted">Loading group...</p>;
  if (!hasData) {
    return (
      <div className="space-y-4">
        <Alert>{result.error || 'Group not found'}</Alert>
        <Link to="/groups" className="text-fg underline">Back to groups</Link>
      </div>
    );
  }

  const { group, courses } = result;
  const roster = group.roster ?? [];
  const courseTitle = courses.find((c) => c._id === group.course)?.title ?? '-';
  // Certificates only make sense once the group has started
  const showCertificates = group.status === 'in_progress' || group.status === 'completed';

  // Reminder banner (only one at a time). Nothing happens automatically.
  const today = todayString();
  let banner = '';
  if (group.status === 'waiting' && toDateString(group.startDate) < today) banner = 'Start date has passed';
  else if (group.status !== 'completed' && toDateString(group.endDate) < today) banner = 'Group ended, mark as completed';

  const handleUnassign = async (row) => {
    setBusyId(row.enrollmentId);
    setActionError('');
    try {
      await unassignEnrollment(row.enrollmentId);
      reload();
    } catch (err) {
      setActionError(err.message);
    } finally {
      setBusyId('');
    }
  };

  // What each confirm dialog says and does
  const dialogs = {
    delete: {
      title: 'Delete this group?',
      message: 'The group is removed and its students go back to the applicants list.',
      confirmLabel: 'Delete group',
      danger: true,
      run: async () => {
        await deleteGroup(group._id);
        navigate('/groups');
      },
    },
    start: {
      title: 'Start this group?',
      message: "This locks the students and the schedule and creates the attendance sheet. You can't add students after this.",
      confirmLabel: 'Start group',
      danger: false,
      run: async () => {
        await startGroup(group._id);
        reload();
      },
    },
    complete: {
      title: 'Complete this group?',
      message: 'In-progress students are marked as completed and the attendance sheet is locked.',
      confirmLabel: 'Complete group',
      danger: false,
      run: async () => {
        await completeGroup(group._id);
        reload();
      },
    },
    drop: {
      title: 'Drop this student?',
      message: dialog?.row
        ? `${dialog.row.firstName} ${dialog.row.lastName} leaves the group. Their attendance stays on the sheet.`
        : '',
      confirmLabel: 'Drop student',
      danger: true,
      run: async () => {
        await dropEnrollment(dialog.row.enrollmentId);
        reload();
      },
    },
  };
  const current = dialog ? dialogs[dialog.kind] : null;

  return (
    <section aria-labelledby="group-heading" className="min-h-full space-y-6">
      <div>
        <Link to="/groups" className="text-sm text-fg-muted underline">Back to groups</Link>
        <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 id="group-heading" className="text-2xl font-semibold text-fg">{group.name}</h1>
            <div className="mt-2 flex items-center gap-3">
              <StatusBadge status={group.status} />
              <span className="text-sm text-fg-muted">Seats {group.seatsUsed}/{group.capacity}</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {group.status === 'waiting' && (
              <>
                <Button variant="secondary" onClick={() => navigate(`/groups/${group._id}/edit`)}>Edit</Button>
                <Button variant="secondary" onClick={() => setDialog({ kind: 'delete' })}>Delete</Button>
                <Button onClick={() => setDialog({ kind: 'start' })}>Start group</Button>
              </>
            )}
            {group.status === 'in_progress' && (
              <Button onClick={() => setDialog({ kind: 'complete' })}>Complete group</Button>
            )}
          </div>
        </div>
      </div>

      {banner && <p role="status" className={BANNER_STYLE}>{banner}</p>}

      <dl className="grid gap-4 rounded-2xl border border-line bg-surface p-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <dt className="text-fg-muted">Course</dt>
          <dd className="mt-1 text-fg">{courseTitle}</dd>
        </div>
        <div>
          <dt className="text-fg-muted">Lecturer</dt>
          <dd className="mt-1 text-fg">{group.lecturer}</dd>
        </div>
        <div>
          <dt className="text-fg-muted">Dates</dt>
          <dd className="mt-1 text-fg">{formatDate(group.startDate)} - {formatDate(group.endDate)}</dd>
        </div>
        <div>
          <dt className="text-fg-muted">Lecture days</dt>
          <dd className="mt-1 text-fg">{formatDays(group.lectureDays)}</dd>
        </div>
      </dl>

      <section aria-labelledby="students-heading" className="space-y-3">
        <h2 id="students-heading" className="text-lg font-semibold text-fg">Students</h2>
        <Alert>{actionError}</Alert>

        {roster.length === 0 ? (
          <p className="text-fg-muted">No students in this group yet.</p>
        ) : (
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-fg-muted">
                <tr>
                  <th scope="col" className="px-4 py-3 font-medium">Name</th>
                  <th scope="col" className="px-4 py-3 font-medium">Email</th>
                  <th scope="col" className="px-4 py-3 font-medium">Phone</th>
                  <th scope="col" className="px-4 py-3 font-medium">Status</th>
                  {showCertificates && <th scope="col" className="px-4 py-3 font-medium">Certificate</th>}
                  <th scope="col" className="px-4 py-3 font-medium"><span className="sr-only">Actions</span></th>
                </tr>
              </thead>
              <tbody>
                {roster.map((row) => (
                  <tr key={row.enrollmentId} className="border-b border-line last:border-b-0">
                    <td className="px-4 py-3 text-fg">{row.firstName} {row.lastName}</td>
                    <td className="px-4 py-3 text-fg-muted">{row.email}</td>
                    <td className="px-4 py-3 text-fg-muted">{row.phoneNumber}</td>
                    <td className="px-4 py-3"><StatusBadge status={row.status} /></td>
                    {showCertificates && (
                      <td className="px-4 py-3">
                        {row.status === 'in_progress' || row.status === 'completed' ? (
                          <CertificateDownload group={group} student={row} courseTitle={courseTitle} />
                        ) : (
                          <span className="text-fg-muted">-</span>
                        )}
                      </td>
                    )}
                    <td className="px-4 py-3 text-right">
                      {row.status === 'waiting' && (
                        <Button
                          variant="secondary"
                          disabled={busyId === row.enrollmentId}
                          onClick={() => handleUnassign(row)}
                        >
                          Unassign
                        </Button>
                      )}
                      {row.status === 'in_progress' && (
                        <Button variant="secondary" onClick={() => setDialog({ kind: 'drop', row })}>Drop</Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {group.status === 'waiting' && (
        <AssignStudents group={group} seatsUsed={group.seatsUsed} refreshKey={reloadKey} onAssigned={reload} />
      )}

      <section aria-labelledby="attendance-heading" className="space-y-3">
        <h2 id="attendance-heading" className="text-lg font-semibold text-fg">Attendance</h2>
        {group.status === 'waiting' ? (
          <p className="text-fg-muted">Attendance opens when the group starts.</p>
        ) : (
          <AttendanceGrid groupId={group._id} locked={group.status === 'completed'} roster={roster} />
        )}
      </section>

      {current && (
        <ConfirmDialog
          title={current.title}
          message={current.message}
          confirmLabel={current.confirmLabel}
          danger={current.danger}
          onConfirm={current.run}
          onClose={() => setDialog(null)}
        />
      )}
    </section>
  );
}
