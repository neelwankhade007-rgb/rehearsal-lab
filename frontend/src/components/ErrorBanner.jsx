export default function ErrorBanner({ message, onDismiss }) {
  if (!message) return null;

  return (
    <div
      role="alert"
      className="flex items-center justify-between gap-gutter-md px-gutter-md py-gutter-sm rounded border border-error bg-error-container text-on-error-container"
    >
      <div className="flex items-center gap-gutter-sm">
        <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
          error
        </span>
        <span className="font-body text-body-md">{message}</span>
      </div>
      <button
        type="button"
        onClick={onDismiss}
        className="font-label text-label-sm underline hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-error"
      >
        Dismiss
      </button>
    </div>
  );
}
