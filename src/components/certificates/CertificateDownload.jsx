import { useState } from 'react';
import { Download } from 'lucide-react';
import Button from '../ui/button';
import Alert from '../ui/alert';
import { downloadCertificate, isRefusedError } from '../../api/certificates/certificates';

// group: { _id, status } from the API. courseTitle is used for the file name.
// Whether the group is completed comes only from group.status; the backend refuses the rest.
export default function CertificateDownload({ group, courseTitle }) {
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState('');

  const completed = group?.status === 'completed';

  async function handleDownload() {
    if (downloading) return;
    setDownloading(true);
    setError('');
    try {
      await downloadCertificate({ groupId: group._id, courseTitle });
    } catch (e) {
      setError(
        isRefusedError(e)
          ? 'The certificate is not available yet. Your group must be completed first.'
          : 'Could not download the certificate. Please try again.'
      );
    } finally {
      setDownloading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={handleDownload} disabled={!completed || downloading} aria-busy={downloading}>
          <Download className="size-4" aria-hidden="true" />
          {downloading ? 'Downloading...' : 'Download certificate (PDF)'}
        </Button>
        {!completed && <p className="text-sm text-fg-muted">Available when your group is completed</p>}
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
