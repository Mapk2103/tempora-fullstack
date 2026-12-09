import { useEffect, useId, useRef } from 'react';
import '../components/css/confirm-delete.css';

export default function ConfirmDeleteDialog({ title, children, busy, error, onCancel, onConfirm }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="confirm-delete-dialog"
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      aria-busy={busy}
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onCancel();
      }}
    >
      <h2 id={titleId}>{title}</h2>
      <p id={descriptionId}>{children}</p>
      {error && <p className="delete-error" role="alert">{error}</p>}
      <div className="confirm-delete-actions">
        <button type="button" onClick={onCancel} disabled={busy} autoFocus>Cancel</button>
        <button type="button" className="confirm-delete-submit" onClick={onConfirm} disabled={busy}>
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </dialog>
  );
}
