import { useEffect, useRef, useState } from 'react';
import Button from './button';
import Alert from './alert';

// Mounted only while open. onConfirm must return a promise.
// If it fails, the dialog stays open and shows the API error.
export default function ConfirmDialog({ title, message, confirmLabel = 'Confirm', danger = false, onConfirm, onClose }) {
  const dialogRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  const handleConfirm = async () => {
    if (busy) return;
    setBusy(true);
    setError('');
    try {
      await onConfirm();
      onClose();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      onCancel={(e) => busy && e.preventDefault()}
      aria-labelledby="confirm-title"
      className="m-auto w-full max-w-md rounded-2xl border border-line bg-surface p-6 text-fg backdrop:bg-canvas/70"
    >
      <h2 id="confirm-title" className="text-xl font-semibold">{title}</h2>
      <p className="mt-2 text-sm text-fg-muted">{message}</p>

      <div className="mt-4">
        <Alert>{error}</Alert>
      </div>

      <div className="mt-6 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={busy}>Cancel</Button>
        {danger ? (
          <button
            type="button"
            onClick={handleConfirm}
            disabled={busy}
            className="h-11 rounded-lg bg-danger-soft px-4 text-sm font-medium text-danger outline-offset-2 focus-visible:outline-2 focus-visible:outline-brand-fg disabled:opacity-60"
          >
            {busy ? 'Working...' : confirmLabel}
          </button>
        ) : (
          <Button onClick={handleConfirm} disabled={busy}>{busy ? 'Working...' : confirmLabel}</Button>
        )}
      </div>
    </dialog>
  );
}
