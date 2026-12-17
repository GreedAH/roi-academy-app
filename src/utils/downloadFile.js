// Starts a browser download for a Blob
export function saveBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

// "Networking Basics (CCNA)" -> "certificate-networking-basics-ccna.pdf"
export function certificateFileName(courseTitle) {
  const slug = String(courseTitle ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug ? `certificate-${slug}.pdf` : 'certificate.pdf';
}
