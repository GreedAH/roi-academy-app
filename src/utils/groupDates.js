// Every date here is handled as UTC text ("YYYY-MM-DD"), so a Monday never turns into a Sunday.

export const DAYS = [
  { value: 'mon', label: 'Mon' },
  { value: 'tue', label: 'Tue' },
  { value: 'wed', label: 'Wed' },
  { value: 'thu', label: 'Thu' },
  { value: 'fri', label: 'Fri' },
];

const DAY_NUMBERS = { mon: 1, tue: 2, wed: 3, thu: 4, fri: 5 };

const longFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
const shortFormat = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' });
const weekdayFormat = new Intl.DateTimeFormat('en-GB', { weekday: 'short', timeZone: 'UTC' });

// "2026-03-02" or "2026-03-02T00:00:00.000Z" -> "2026-03-02"
export const toDateString = (value) => String(value).slice(0, 10);

const toUtcDate = (value) => new Date(`${toDateString(value)}T00:00:00Z`);

export const formatDate = (value) => longFormat.format(toUtcDate(value));
export const formatShortDate = (value) => shortFormat.format(toUtcDate(value));
export const formatWeekday = (value) => weekdayFormat.format(toUtcDate(value));

// "Mon, Wed"
export const formatDays = (days) =>
  DAYS.filter((day) => days.includes(day.value))
    .map((day) => day.label)
    .join(', ');

// Does this "YYYY-MM-DD" fall on one of the lecture days? (UTC)
export function isLectureDay(dateString, days) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) return false;
  const weekday = toUtcDate(dateString).getUTCDay();
  return days.some((day) => DAY_NUMBERS[day] === weekday);
}

export const todayString = () => new Date().toISOString().slice(0, 10);
