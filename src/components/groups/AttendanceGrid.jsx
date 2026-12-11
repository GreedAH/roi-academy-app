import { useEffect, useRef, useState } from 'react';
import Alert from '../ui/alert';
import { getAttendance, markCell, markDay } from '../../api/attendance/attendance';
import { formatShortDate, formatWeekday, todayString } from '../../utils/groupDates';

// presence: true -> P, false -> A, null -> "-". The letter is always shown, so color is never the only signal.
const CELL = {
  true: { letter: 'P', label: 'present', style: 'bg-success-soft text-success' },
  false: { letter: 'A', label: 'absent', style: 'bg-danger-soft text-danger' },
  null: { letter: '-', label: 'not marked', style: 'bg-surface text-fg-subtle' },
};

// blank -> P -> A -> blank
const nextPresence = (value) => (value === null ? true : value === true ? false : null);

// roster: the students table of the group view (the source of each student's status)
export default function AttendanceGrid({ groupId, locked, roster }) {
  const [data, setData] = useState({ key: null, dates: [], rows: [], error: '' });
  const [actionError, setActionError] = useState('');
  const [pending, setPending] = useState([]); // "enrollmentId|date" of requests in flight
  const scrollRef = useRef(null);
  const loading = data.key !== groupId;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const grid = await getAttendance(groupId);
        if (!cancelled) setData({ key: groupId, dates: grid.dates, rows: grid.rows, error: '' });
      } catch (err) {
        if (!cancelled) setData({ key: groupId, dates: [], rows: [], error: err.message });
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [groupId]);

  // Scroll to the first lecture date that is today or later
  useEffect(() => {
    const box = scrollRef.current;
    if (!box || data.dates.length === 0) return;
    const today = todayString();
    const target = data.dates.find((date) => date >= today);
    if (!target) return;
    const header = box.querySelector(`[data-date="${target}"]`);
    const nameColumn = box.querySelector('[data-name-column]');
    if (header) box.scrollLeft = header.offsetLeft - (nameColumn?.offsetWidth ?? 0);
  }, [data.dates, data.key]);

  const statusOf = (row) => roster.find((s) => s.enrollmentId === row.enrollmentId)?.status ?? row.enrollmentStatus;
  const isDropped = (row) => statusOf(row) === 'dropped';
  const nameOf = (row) => `${row.firstName} ${row.lastName}`;

  // Changes cells on screen. changes: [{ enrollmentId, date, presence }]
  const applyChanges = (changes) =>
    setData((prev) => ({
      ...prev,
      rows: prev.rows.map((row) => {
        const mine = changes.filter((c) => c.enrollmentId === row.enrollmentId);
        if (mine.length === 0) return row;
        return {
          ...row,
          days: row.days.map((day) => {
            const change = mine.find((c) => c.date === day.date);
            return change ? { ...day, presence: change.presence } : day;
          }),
        };
      }),
    }));

  const handleCell = async (row, date, current) => {
    const id = `${row.enrollmentId}|${date}`;
    if (pending.includes(id)) return;

    const next = nextPresence(current);
    setActionError('');
    setPending((prev) => [...prev, id]);
    applyChanges([{ enrollmentId: row.enrollmentId, date, presence: next }]); // optimistic

    try {
      await markCell(row.enrollmentId, date, next);
    } catch (err) {
      applyChanges([{ enrollmentId: row.enrollmentId, date, presence: current }]); // put the old value back
      setActionError(err.message);
    } finally {
      setPending((prev) => prev.filter((x) => x !== id));
    }
  };

  const handleAllPresent = async (date) => {
    const targets = data.rows.filter((row) => !isDropped(row));
    if (targets.length === 0) return;

    const before = targets.map((row) => ({
      enrollmentId: row.enrollmentId,
      date,
      presence: row.days.find((d) => d.date === date)?.presence ?? null,
    }));

    setActionError('');
    applyChanges(targets.map((row) => ({ enrollmentId: row.enrollmentId, date, presence: true })));

    try {
      await markDay(groupId, date, targets.map((row) => ({ enrollmentId: row.enrollmentId, presence: true })));
    } catch (err) {
      applyChanges(before);
      setActionError(err.message);
    }
  };

  if (loading) return <p className="text-fg-muted">Loading attendance...</p>;
  if (data.error) return <Alert>{data.error}</Alert>;
  if (data.rows.length === 0) return <p className="text-fg-muted">No students in this group.</p>;

  return (
    <div className="space-y-3">
      {locked && <p className="text-sm text-fg-muted">Group completed, attendance is locked.</p>}
      <Alert>{actionError}</Alert>

      <div ref={scrollRef} className="max-h-[70vh] overflow-auto rounded-2xl border border-line bg-surface">
        <table className="border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              <th
                scope="col"
                data-name-column
                className="sticky left-0 top-0 z-20 min-w-44 border-b border-r border-line bg-surface px-3 py-2 text-left font-medium text-fg-muted"
              >
                Student
              </th>
              {data.dates.map((date) => (
                <th
                  key={date}
                  scope="col"
                  data-date={date}
                  className="sticky top-0 z-10 min-w-20 border-b border-line bg-surface px-2 py-2 text-center font-medium text-fg-muted"
                >
                  <span className="block text-xs text-fg-subtle">{formatWeekday(date)}</span>
                  <span className="block whitespace-nowrap">{formatShortDate(date)}</span>
                  {!locked && (
                    <button
                      type="button"
                      onClick={() => handleAllPresent(date)}
                      className="mt-1 rounded bg-surface-2 px-1.5 py-0.5 text-xs text-fg outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg"
                    >
                      All present
                      <span className="sr-only"> on {formatShortDate(date)}</span>
                    </button>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.rows.map((row) => {
              const dropped = isDropped(row);
              return (
                <tr key={row.enrollmentId} className={dropped ? 'opacity-60' : ''}>
                  <th
                    scope="row"
                    className="sticky left-0 z-10 whitespace-nowrap border-b border-r border-line bg-surface px-3 py-2 text-left font-medium text-fg"
                  >
                    {nameOf(row)}
                    {dropped && <span className="ml-2 text-xs font-normal text-danger">dropped</span>}
                  </th>
                  {row.days.map((day) => {
                    const cell = CELL[String(day.presence)];
                    const readOnly = locked || dropped;
                    return (
                      <td key={day.date} className="border-b border-line p-1 text-center">
                        {readOnly ? (
                          <span className={`inline-block w-full rounded px-2 py-1.5 ${cell.style}`}>
                            {cell.letter}
                            <span className="sr-only">
                              {nameOf(row)}, {formatShortDate(day.date)}, {cell.label}
                            </span>
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleCell(row, day.date, day.presence)}
                            aria-label={`${nameOf(row)}, ${formatShortDate(day.date)}, ${cell.label}`}
                            className={`w-full rounded px-2 py-1.5 font-medium outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg ${cell.style}`}
                          >
                            {cell.letter}
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
