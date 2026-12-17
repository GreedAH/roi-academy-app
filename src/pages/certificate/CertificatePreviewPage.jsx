import { useState } from 'react';
import Select from '../../components/ui/select';
import CertificateDownload from '../../components/certificates/CertificateDownload';

// Temporary page to test the certificate button with dummy groups.
// Delete it (and its route) once the button sits on the real student page.
const SCENARIOS = [
  { value: 'completed', label: 'Group completed' },
  { value: 'in_progress', label: 'Group in progress (not completed)' },
  { value: 'waiting', label: 'Group waiting (not completed)' },
  { value: 'refuse', label: 'Completed in UI, but the server refuses (409)' },
  { value: 'fail', label: 'Completed in UI, but the server fails (500)' },
];

export default function CertificatePreviewPage() {
  const [scenario, setScenario] = useState('completed');

  const status = ['in_progress', 'waiting'].includes(scenario) ? scenario : 'completed';
  const group = { _id: `${scenario}-group-1`, status };

  return (
    <div className="flex max-w-2xl flex-col gap-6 p-6">
      <h1 className="text-2xl font-semibold text-fg">Certificate preview (dummy data)</h1>
      <Select label="Scenario" value={scenario} onChange={(e) => setScenario(e.target.value)} options={SCENARIOS} />
      <div className="rounded-xl border border-line bg-surface p-5">
        <p className="mb-4 text-fg">Introduction to Web Development</p>
        <CertificateDownload key={scenario} group={group} courseTitle="Introduction to Web Development" />
      </div>
    </div>
  );
}
