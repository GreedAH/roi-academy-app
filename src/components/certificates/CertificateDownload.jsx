import { useState } from 'react';
import { Download } from 'lucide-react';
import Button from '../ui/button';
import Alert from '../ui/alert';
import { downloadCertificate } from '../../utils/certificate';
import { formatDate } from '../../utils/groupDates';

// One certificate button for one student row of the group page.
// It is on only when the group (group.status) and the student are both completed.
export default function CertificateDownload({ group, student, courseTitle }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const studentName = `${student.firstName} ${student.lastName}`;
  const available = group.status === 'completed' && student.status === 'completed';

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    setError('');
    try {
      await downloadCertificate({
        studentName,
        courseTitle,
        groupName: group.name,
        lecturer: group.lecturer,
        startDate: formatDate(group.startDate),
        endDate: formatDate(group.endDate),
      });
    } catch {
      setError('Could not create the certificate. Please try again.');
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          size="sm"
          onClick={handleDownload}
          disabled={!available || downloading}
          aria-busy={downloading}
          aria-label={`Download certificate for ${studentName}`}
        >
          <Download className="size-4" aria-hidden="true" />
          {downloading ? 'Downloading...' : 'Certificate (PDF)'}
        </Button>
        {!available && <span className="text-xs text-fg-muted">Available when your group is completed</span>}
      </div>

      {error && (
        <div className="flex flex-wrap items-center gap-3">
          <Alert>{error}</Alert>
          <Button variant="secondary" size="sm" onClick={handleDownload} disabled={downloading}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
