import { api } from '../api';

// Public. { courseId, firstName, lastName, email, phoneNumber, consent, website }
export function applyForCourse(data) {
  return api('/apply', { method: 'POST', body: data });
}
