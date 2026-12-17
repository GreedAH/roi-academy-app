import { saveBlob } from './downloadFile';

// "Arta Krasniqi", "Networking Basics (CCNA)" -> "certificate-arta-krasniqi-networking-basics-ccna.pdf"
export function certificateFileName(studentName, courseTitle) {
  const slug = `${studentName} ${courseTitle}`
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `certificate-${slug}.pdf` : 'certificate.pdf';
}

// Builds the certificate PDF with PDFKit. PDFKit is loaded when the first certificate is made.
export async function createCertificatePdf({ studentName, courseTitle, groupName, startDate, endDate }) {
  const [{ PDFDocument, registerStdFonts }, { default: Helvetica }, { default: HelveticaBold }] = await Promise.all([
    import('pdfkit'),
    import('pdfkit/standard-fonts/Helvetica'),
    import('pdfkit/standard-fonts/HelveticaBold'),
  ]);
  registerStdFonts(Helvetica, HelveticaBold);

  const doc = new PDFDocument({
    size: 'A4',
    layout: 'landscape',
    margin: 60,
    info: { Title: `Certificate - ${studentName}`, Author: 'ROI Academy' },
  });

  const chunks = [];
  const finished = new Promise((resolve, reject) => {
    doc.on('data', (chunk) => chunks.push(chunk));
    doc.on('end', () => resolve(new Blob(chunks, { type: 'application/pdf' })));
    doc.on('error', reject);
  });

  const left = doc.page.margins.left;
  const width = doc.page.width - doc.page.margins.left - doc.page.margins.right;
  const center = { width, align: 'center' };

  doc.lineWidth(2).rect(30, 30, doc.page.width - 60, doc.page.height - 60).stroke('#444444');

  doc.fillColor('#111111').font('Helvetica-Bold').fontSize(36).text('Certificate of Completion', left, 110, center);
  doc.moveDown(0.8).font('Helvetica').fontSize(16).fillColor('#555555').text('This certifies that', center);
  doc.moveDown(0.6).font('Helvetica-Bold').fontSize(30).fillColor('#111111').text(studentName, center);
  doc.moveDown(0.6).font('Helvetica').fontSize(16).fillColor('#555555').text('has successfully completed the course', center);
  doc.moveDown(0.6).font('Helvetica-Bold').fontSize(24).fillColor('#111111').text(courseTitle, center);
  doc.moveDown(0.8).font('Helvetica').fontSize(14).fillColor('#555555').text(`${groupName}  |  ${startDate} - ${endDate}`, center);
  doc.font('Helvetica-Bold').fontSize(16).fillColor('#111111').text('ROI Academy', left, doc.page.height - 110, center);

  doc.end();
  return finished;
}

// details: { studentName, courseTitle, groupName, startDate, endDate }
export async function downloadCertificate(details) {
  const blob = await createCertificatePdf(details);
  saveBlob(blob, certificateFileName(details.studentName, details.courseTitle));
}
