import { api } from '../api';

// { dates, rows }
export function getAttendance(groupId) {
  return api(`/groups/${groupId}/attendance`);
}

// One cell. presence: true | false | null
export function markCell(enrollmentId, date, presence) {
  return api(`/attendance/${enrollmentId}`, { method: 'PATCH', body: { date, presence } });
}

// A whole lecture day. items: [{ enrollmentId, presence }]
export function markDay(groupId, date, items) {
  return api(`/groups/${groupId}/attendance/${date}`, { method: 'PUT', body: items });
}
