import { api } from '../api';

// Builds "?a=1&b=2" from an object and leaves out empty values
function toQuery(params) {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value) query.set(key, value);
  });
  const text = query.toString();
  return text ? `?${text}` : '';
}

export function getGroups({ course, status } = {}) {
  return api(`/groups${toQuery({ course, status })}`);
}

export function getGroup(id) {
  return api(`/groups/${id}`);
}

export function createGroup(data) {
  return api('/groups', { method: 'POST', body: data });
}

export function updateGroup(id, data) {
  return api(`/groups/${id}`, { method: 'PATCH', body: data });
}

export function deleteGroup(id) {
  return api(`/groups/${id}`, { method: 'DELETE' });
}

export function assignStudents(id, enrollmentIds) {
  return api(`/groups/${id}/assign`, { method: 'POST', body: { enrollmentIds } });
}

export function startGroup(id) {
  return api(`/groups/${id}/start`, { method: 'POST' });
}

export function completeGroup(id) {
  return api(`/groups/${id}/complete`, { method: 'POST' });
}

// Course lists used by the group pages.
// Admin: every course, so a group of an archived course still shows its title
export function getCourseList() {
  return api('/courses/all');
}

// Public: published courses only (the course select on the create form).
// The public endpoint names the id "id", the admin one "_id". Both are given "_id" here.
export async function getPublishedCourseList() {
  const courses = await api('/courses');
  return (courses ?? []).map((course) => ({ ...course, _id: course.id }));
}
