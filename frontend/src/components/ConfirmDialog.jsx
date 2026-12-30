import { useEffect, useRef } from 'react';

export default function ConfirmDialog({ open, title, message, onCancel, onConfirm }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-labelledby="confirm-delete-title"
      aria-describedby="confirm-delete-body"
      onCancel={(e) => {
        e.preventDefault();
        onCancel();
      }}
      className="w-full max-w-sm rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-0 text-on-surface"
    >
      <header className="px-gutter-lg pt-gutter-lg pb-gutter-sm">
        <h2 id="confirm-delete-title" className="font-headline text-headline-md text-on-surface">
          {title}
        </h2>
      </header>
      <div id="confirm-delete-body" className="px-gutter-lg pb-gutter-lg">
        <p className="font-body text-body-md text-on-surface-variant">{message}</p>
      </div>
      <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface-container-low">
        <button
          type="button"
          onClick={onCancel}
          className="px-gutter-md py-gutter-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container font-label text-label-lg"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="px-gutter-md py-gutter-sm rounded bg-error text-on-error hover:opacity-90 font-label text-label-lg"
        >
          Delete
        </button>
      </footer>
    </dialog>
  );
}
