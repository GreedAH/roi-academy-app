import { api } from '../api';

// Admin list of applications, for example { course, status: 'applied' }
export function getEnrollments({ course, status } = {}) {
  const query = new URLSearchParams();
  if (course) query.set('course', course);
  if (status) query.set('status', status);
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
