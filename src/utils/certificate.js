import { saveBlob } from './downloadFile';

// The PDF cannot use Tailwind classes, so these values mirror the tokens in src/index.css.
// If the palette changes there, change it here too.
const COLOR = {
  canvas: '#0A0E29',
  surface: '#121740',
  line: '#2B3266',
  lineStrong: '#626CB8',
  fg: '#F3F4FF',
  fgMuted: '#A8AFD8',
  fgSubtle: '#8A92C2',
  brand: '#6464E4',
  brandFg: '#9C9DF5',
  accent: '#FBFC5B', // the one yellow touch on the page
};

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
export async function createCertificatePdf({ studentName, courseTitle, groupName, lecturer, startDate, endDate }) {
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

  const pageWidth = doc.page.width;
  const pageHeight = doc.page.height;
  const side = 90; // text area: from "side" to "pageWidth - side"
  const center = { width: pageWidth - side * 2, align: 'center' };

  // Page and panel
  doc.rect(0, 0, pageWidth, pageHeight).fill(COLOR.canvas);
  doc.lineWidth(1.5).roundedRect(36, 36, pageWidth - 72, pageHeight - 72, 16).fillAndStroke(COLOR.surface, COLOR.lineStrong);
  doc.rect(36 + 16, 36, pageWidth - 72 - 32, 6).fill(COLOR.brand);

  // Heading
  doc.font('Helvetica-Bold').fontSize(12).fillColor(COLOR.brandFg).text('ROI ACADEMY', side, 78, { ...center, characterSpacing: 4 });
  doc.moveDown(0.9).font('Helvetica-Bold').fontSize(38).fillColor(COLOR.fg).text('Certificate of Completion', center);
  const ruleY = doc.y + 10;
  doc.lineWidth(3).moveTo(pageWidth / 2 - 45, ruleY).lineTo(pageWidth / 2 + 45, ruleY).stroke(COLOR.accent);

  // Body
  doc.y = ruleY + 26;
  doc.font('Helvetica').fontSize(15).fillColor(COLOR.fgMuted).text('This certifies that', side, doc.y, center);
  doc.moveDown(0.5).font('Helvetica-Bold').fontSize(32).fillColor(COLOR.fg).text(studentName, center);
  doc.moveDown(0.5).font('Helvetica').fontSize(15).fillColor(COLOR.fgMuted).text('has successfully completed the course', center);
  doc.moveDown(0.5).font('Helvetica-Bold').fontSize(24).fillColor(COLOR.brandFg).text(courseTitle, center);
  doc.moveDown(0.7).font('Helvetica').fontSize(13).fillColor(COLOR.fgMuted).text(`${groupName}  |  ${startDate} - ${endDate}`, center);

  // Signatures: lecturer on the left, the academy on the right
  const footerY = pageHeight - 128;
  const blockWidth = 210;
  const block = (x, name, label) => {
    doc.lineWidth(1).moveTo(x, footerY).lineTo(x + blockWidth, footerY).stroke(COLOR.lineStrong);
    doc.font('Helvetica-Bold').fontSize(14).fillColor(COLOR.fg).text(name, x, footerY + 8, { width: blockWidth, align: 'center' });
    doc.font('Helvetica').fontSize(11).fillColor(COLOR.fgSubtle).text(label, x, footerY + 28, { width: blockWidth, align: 'center' });
  };
  if (lecturer) block(side, lecturer, 'Lecturer / Trainer');
  block(pageWidth - side - blockWidth, 'ROI Academy', 'Issued by');

  doc.end();
  return finished;
}

// details: { studentName, courseTitle, groupName, lecturer, startDate, endDate }
export async function downloadCertificate(details) {
  const blob = await createCertificatePdf(details);
  saveBlob(blob, certificateFileName(details.studentName, details.courseTitle));
}
