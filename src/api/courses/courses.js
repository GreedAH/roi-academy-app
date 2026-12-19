import { api } from '../api';

// Public: published courses only
export function getCourses() {
  return api('/courses');
}

// Admin: all courses (draft, published, archived), newest first
export function getAllCourses() {
  return api('/courses/all');
}

export function createCourse(data) {
  return api('/courses', { method: 'POST', body: data });
}

export function updateCourse(id, data) {
  return api(`/courses/${id}`, { method: 'PATCH', body: data });
}

// Public: one published course
export function getCourse(id) {
  return api(`/courses/${id}`);
}
