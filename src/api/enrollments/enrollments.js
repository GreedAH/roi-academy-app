import { api } from '../api';
import { getCourseList } from '../groups/groups';

export const PAGE_SIZE = 20;

// Backend (Applicants card):
//   GET  /enrollments?course=&status=&q=&page=&limit=
//        -> { items: [{ id, status, createdAt, user: { name, email, phone },
//                       course: { title }, group: { name } | null }], page, limit, total }
//   POST /enrollments/:id/reject -> 200, 409 when it is no longer "applied", 404 when it does not exist

// Admin list of applications. The backend answers { items, page, limit, total }.
// Search text goes in "q" (the server looks at name and email).
export function getEnrollments({ course, status, q, page, limit } = {}) {
  const query = new URLSearchParams();
  if (course) query.set('course', course);
  if (status) query.set('status', status);
  if (q) query.set('q', q);
  if (page) query.set('page', String(page));
  if (limit) query.set('limit', String(limit));
  const text = query.toString();
  return api(`/enrollments${text ? `?${text}` : ''}`);
}

// One row for the applicants table
function toApplicantRow(item) {
  return {
    id: item.id,
    name: item.user?.name || '-',
    email: item.user?.email ?? '',
    phone: item.user?.phone ?? '',
    courseTitle: item.course?.title ?? '',
    status: item.status,
    appliedAt: item.createdAt ?? null,
    groupName: item.group?.name ?? '',
  };
}

// status: '' means every status
export async function getApplicants({ course = '', status = '', q = '', page = 1 } = {}) {
  const data = await getEnrollments({ course, status, q, page, limit: PAGE_SIZE });
  return {
    applicants: (data?.items ?? []).map(toApplicantRow),
    total: data?.total ?? 0,
  };
}

// Every course, not only the published ones (for the course filter)
export function getApplicantCourses() {
  return getCourseList();
}

// waiting -> applied
export function unassignEnrollment(id) {
  return api(`/enrollments/${id}/unassign`, { method: 'POST' });
}

// in_progress -> dropped
export function dropEnrollment(id) {
  return api(`/enrollments/${id}/drop`, { method: 'POST' });
}

// applied -> rejected
export function rejectEnrollment(id) {
  return api(`/enrollments/${id}/reject`, { method: 'POST' });
}

// The enrollment is no longer "applied" (already rejected or assigned)
export const isConflictError = (error) => error?.status === 409;
