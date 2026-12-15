// Dummy data for the Applicants page while the backend is not ready.
// Delete this file when applicants.js uses the real API (USE_MOCK = false).

const COURSES = [
  { _id: 'course-web', title: 'Introduction to Web Development', status: 'published' },
  { _id: 'course-net', title: 'Networking Basics (CCNA)', status: 'published' },
  { _id: 'course-py', title: 'Python for Beginners', status: 'archived' },
];

// Same shape the real API is expected to return: the student inside "user", the course and group populated
let applicants = [
  { _id: 'a1', user: { firstName: 'Arta', lastName: 'Gashi', email: 'arta.gashi@example.com', phoneNumber: '+38344111001' }, course: COURSES[0], status: 'applied', group: null, createdAt: '2026-12-14T09:10:00.000Z' },
  { _id: 'a2', user: { firstName: 'Blend', lastName: 'Krasniqi', email: 'blend.k@example.com', phoneNumber: '+38344111002' }, course: COURSES[0], status: 'applied', group: null, createdAt: '2026-12-13T15:42:00.000Z' },
  { _id: 'a3', user: { firstName: 'Drita', lastName: 'Berisha', email: 'drita.berisha@example.com', phoneNumber: '+38344111003' }, course: COURSES[1], status: 'applied', group: null, createdAt: '2026-12-12T11:05:00.000Z' },
  { _id: 'a4', user: { firstName: 'Fisnik', lastName: 'Hoxha', email: 'fisnik.h@example.com', phoneNumber: '+38344111004' }, course: COURSES[1], status: 'applied', group: null, createdAt: '2026-12-10T18:30:00.000Z' },
  // Rejecting this one answers 409 (as if someone else assigned it in the meantime). It becomes "waiting".
  { _id: 'a5', user: { firstName: 'Test', lastName: 'Conflict', email: 'conflict@example.com', phoneNumber: '+38344111005' }, course: COURSES[0], status: 'applied', group: null, createdAt: '2026-12-09T08:00:00.000Z' },
  { _id: 'a6', user: { firstName: 'Egzona', lastName: 'Rama', email: 'egzona.rama@example.com', phoneNumber: '+38344111006' }, course: COURSES[0], status: 'waiting', group: { _id: 'g1', name: 'JS Group 1' }, createdAt: '2026-12-05T10:20:00.000Z' },
  { _id: 'a7', user: { firstName: 'Granit', lastName: 'Morina', email: 'granit.m@example.com', phoneNumber: '+38344111007' }, course: COURSES[0], status: 'in_progress', group: { _id: 'g1', name: 'JS Group 1' }, createdAt: '2026-11-28T14:00:00.000Z' },
  { _id: 'a8', user: { firstName: 'Lirie', lastName: 'Shala', email: 'lirie.shala@example.com', phoneNumber: '+38344111008' }, course: COURSES[2], status: 'completed', group: { _id: 'g2', name: 'Python Group A' }, createdAt: '2026-06-02T09:00:00.000Z' },
  { _id: 'a9', user: { firstName: 'Valon', lastName: 'Kelmendi', email: 'valon.k@example.com', phoneNumber: '+38344111009' }, course: COURSES[1], status: 'rejected', group: null, createdAt: '2026-12-01T12:12:00.000Z' },
  { _id: 'a10', user: { firstName: 'Rina', lastName: 'Zeka', email: 'rina.zeka@example.com', phoneNumber: '+38344111010' }, course: COURSES[1], status: 'dropped', group: { _id: 'g3', name: 'CCNA Group 1' }, createdAt: '2026-10-15T16:45:00.000Z' },
];

const wait = (ms = 400) => new Promise((resolve) => setTimeout(resolve, ms));

export async function mockGetApplicants({ course, status } = {}) {
  await wait();
  // Test helper: open /admin/applicants?course=fail to see the error state
  if (course === 'fail') throw new Error('Could not load applicants (mock error)');
  return applicants
    .filter((a) => !course || a.course._id === course)
    .filter((a) => !status || a.status === status)
    .map((a) => structuredClone(a));
}

export async function mockGetCourses() {
  await wait(150);
  return structuredClone(COURSES);
}

export async function mockReject(id) {
  await wait();
  const applicant = applicants.find((a) => a._id === id);
  if (!applicant) throw new Error('Enrollment not found');
  if (applicant._id === 'a5') {
    applicant.status = 'waiting';
    applicant.group = { _id: 'g1', name: 'JS Group 1' };
  }
  if (applicant.status !== 'applied') {
    const error = new Error('Only an applied student can be rejected');
    error.status = 409;
    throw error;
  }
  applicant.status = 'rejected';
  return structuredClone(applicant);
}
