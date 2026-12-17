import { getCourseList } from '../groups/groups';
import { getEnrollments, rejectEnrollment } from '../enrollments/enrollments';

export const PAGE_SIZE = 20;

// Backend (Applicants card):
//   GET  /enrollments?course=&status=&q=&page=&limit=
//        -> { items: [{ id, status, createdAt, user: { name, email, phone },
//                       course: { title }, group: { name } | null }], page, limit, total }
//   POST /enrollments/:id/reject -> 200, 409 when it is no longer "applied", 404 when it does not exist

// One row for the table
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

// Every course, not only the published ones
export function getApplicantCourses() {
  return getCourseList();
}

export function rejectApplicant(id) {
  return rejectEnrollment(id);
}

// The enrollment is no longer "applied" (already rejected or assigned)
export const isConflictError = (error) => error?.status === 409;
