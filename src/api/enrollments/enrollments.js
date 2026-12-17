import { api } from '../api';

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
