import { getCourseList } from '../groups/groups';
import { getEnrollments, rejectEnrollment } from '../enrollments/enrollments';
import { mockGetApplicants, mockGetCourses, mockReject } from './mockApplicants';

// true: dummy data (backend not ready). false: the real API.
// When you switch it to false, delete mockApplicants.js and the import above.
const USE_MOCK = true;

// What the page expects from the backend (Applicants backend card):
//   GET  /enrollments?course=<id>&status=<status>  -> [{ _id, status, createdAt,
//                                                        user: { firstName, lastName, email, phoneNumber },
//                                                        course: { _id, title }, group: { _id, name } | null }]
//   POST /enrollments/:id/reject                   -> 200, or 409 when it is no longer "applied"
// toApplicantRow also accepts a flat shape (student fields on the enrollment itself,
// course or group as plain ids), so small differences in the backend do not break the page.

// One row for the table, whatever the API shape is
export function toApplicantRow(enrollment) {
  const user = enrollment.user && typeof enrollment.user === 'object' ? enrollment.user : enrollment;
  const course = enrollment.course && typeof enrollment.course === 'object' ? enrollment.course : null;
  const group = enrollment.group && typeof enrollment.group === 'object' ? enrollment.group : null;

  return {
    id: enrollment._id ?? enrollment.id,
    name: [user.firstName, user.lastName].filter(Boolean).join(' ') || '-',
    email: user.email ?? '',
    phone: user.phoneNumber ?? user.phone ?? '',
    courseId: course ? course._id ?? course.id : enrollment.course ?? '',
    courseTitle: course?.title ?? enrollment.courseTitle ?? '',
    status: enrollment.status,
    appliedAt: enrollment.createdAt ?? enrollment.appliedAt ?? null,
    groupName: group?.name ?? enrollment.groupName ?? '',
  };
}

// status: '' means every status
export async function getApplicants({ course = '', status = '' } = {}) {
  const list = USE_MOCK ? await mockGetApplicants({ course, status }) : await getEnrollments({ course, status });
  return (list ?? []).map(toApplicantRow);
}

// Every course, not only the published ones
export function getApplicantCourses() {
  return USE_MOCK ? mockGetCourses() : getCourseList();
}

export function rejectApplicant(id) {
  return USE_MOCK ? mockReject(id) : rejectEnrollment(id);
}

// The enrollment is no longer "applied" (already rejected or assigned)
export const isConflictError = (error) => error?.status === 409;
