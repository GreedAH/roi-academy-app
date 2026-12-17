import { saveBlob, certificateFileName } from '../../utils/downloadFile';

// true: dummy download (backend not ready). false: the real API.
// When you switch it to false, delete the mock part of this file.
const USE_MOCK = true;

// Assumed backend contract (Certificate backend card, to confirm):
//   GET /groups/:id/certificate -> the PDF file (application/pdf)
//   403 or 409 when the group is not completed
// A refusal must show the "not available yet" message, so isRefusedError() checks for both.

export const isRefusedError = (e) => e?.status === 403 || e?.status === 409;

// A tiny valid PDF, so the dummy download opens like a real file
function makeDummyPdf(courseTitle) {
  const text = `Certificate (dummy): ${courseTitle}`.replace(/[()\\]/g, '');
  const stream = `BT /F1 20 Tf 60 740 Td (${text}) Tj ET`;
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let pdf = '%PDF-1.4\n';
  const offsets = [];
  objects.forEach((body, i) => {
    offsets.push(pdf.length);
    pdf += `${i + 1} 0 obj\n${body}\nendobj\n`;
  });
  const xref = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.forEach((o) => {
    pdf += `${String(o).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;
  return new Blob([pdf], { type: 'application/pdf' });
}

// Dummy ids that start with "refuse" or "fail" make the dummy server answer with an error
async function mockFetchCertificate(groupId, courseTitle) {
  await new Promise((resolve) => setTimeout(resolve, 900));
  if (String(groupId).startsWith('refuse')) {
    throw Object.assign(new Error('Group is not completed'), { status: 409 });
  }
  if (String(groupId).startsWith('fail')) {
    throw Object.assign(new Error('Server error'), { status: 500 });
  }
  return makeDummyPdf(courseTitle);
}

export async function downloadCertificate({ groupId, courseTitle }) {
  const blob = await mockFetchCertificate(groupId, courseTitle);
  saveBlob(blob, certificateFileName(courseTitle));
}

// USE_MOCK stays so the real branch can be added next to it (see the TODO in the PR)
export { USE_MOCK };
