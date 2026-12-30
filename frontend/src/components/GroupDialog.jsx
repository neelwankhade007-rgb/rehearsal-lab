import { useEffect, useRef, useState } from 'react';

export default function GroupDialog({ open, initialGroup, onClose, onSave }) {
  const dialogRef = useRef(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (open) {
      setName(initialGroup?.name ?? '');
      setDescription(initialGroup?.description ?? '');
    }
  }, [open, initialGroup]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onSave({ name: trimmedName, description: description.trim() });
  }

  const isEditing = Boolean(initialGroup);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="group-dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="w-full max-w-md rounded-md bg-surface-container-lowest border border-outline-variant shadow-sm p-0 text-on-surface"
    >
      <form onSubmit={handleSubmit}>
        <header className="flex items-start justify-between gap-gutter-md px-gutter-lg py-gutter-md border-b border-outline-variant">
          <h2 id="group-dialog-title" className="font-headline text-headline-md text-on-surface">
            {isEditing ? 'Edit group' : 'Create group'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </header>
        <div className="p-gutter-lg flex flex-col gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface">Group name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter group name"
              className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-sm text-on-surface">Description</span>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter group description"
              className="w-full px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
            />
          </label>
        </div>
        <footer className="flex items-center justify-end gap-gutter-sm px-gutter-lg py-gutter-md border-t border-outline-variant bg-surface-container-low">
          <button
            type="button"
            onClick={onClose}
            className="px-gutter-md py-gutter-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container font-label text-label-lg"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 font-label text-label-lg"
          >
            Save group
          </button>
        </footer>
      </form>
    </dialog>
  );
}
