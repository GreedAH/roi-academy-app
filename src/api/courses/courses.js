import { api } from '../api';

export function getCourses() {
  return api('/courses');
}