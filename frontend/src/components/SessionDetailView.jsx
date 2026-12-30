import { formatBytes, formatDateTime, statusBadgeClasses } from '../utils/format';

export default function SessionDetailView({
  session,
  objectUrls,
  onBack,
  onEditSession,
  onDeleteSession,
  onUploadRecording,
  onDeleteRecording,
}) {
  if (!session) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              arrow_back
            </span>
            <span>Back to group</span>
          </button>
        </div>

        <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center">
          <div className="w-10 h-10 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              event_note
            </span>
          </div>
          <div className="flex flex-col gap-gutter-xs max-w-md">
            <h1 className="font-headline text-headline-lg text-on-surface text-balance">
              No session selected
            </h1>
            <p className="font-body text-body-md text-on-surface-variant text-pretty">
              Select a rehearsal session from a group to view its details and manage audio
              recordings.
            </p>
          </div>
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 font-label text-label-lg"
          >
            Return to groups
          </button>
        </section>
      </div>
    );
  }

  const recordings = session.recordings || [];

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to group</span>
        </button>
      </div>

      <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-gutter-sm flex-wrap">
              <h1 className="font-headline text-headline-lg text-on-surface">
                {session.title}
              </h1>
              <span
                className={`inline-block px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm capitalize ${statusBadgeClasses(
                  session.status
                )}`}
              >
                {session.status || 'scheduled'}
              </span>
            </div>
            <p className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
              {formatDateTime(session.scheduledAt)}
            </p>
          </div>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={onEditSession}
              className="inline-flex items-center justify-center px-gutter-md py-gutter-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low font-label text-label-lg"
            >
              Edit session
            </button>
            <button
              type="button"
              onClick={onDeleteSession}
              aria-label="Delete session"
              className="inline-flex items-center justify-center p-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-error-container hover:text-on-error-container hover:border-error"
            >
              <span className="material-symbols-outlined text-headline-md">delete</span>
            </button>
          </div>
        </div>
        <p className="font-body text-body-md text-on-surface-variant max-w-prose">
          {session.description || 'No description provided.'}
        </p>
      </section>

      <section className="flex flex-col gap-gutter-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md">
          <h2 className="font-headline text-headline-md text-on-surface">Recordings</h2>
          <label className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 cursor-pointer font-label text-label-lg">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              upload_file
            </span>
            <span>Upload audio file</span>
            <input
              type="file"
              accept="audio/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadRecording(file);
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>
        </div>

        {recordings.length === 0 ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-on-surface-variant"
              aria-hidden="true"
            >
              audio_file
            </span>
            <p className="font-body text-body-md text-on-surface-variant">
              No recordings uploaded for this session yet.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-gutter-sm">
            {recordings.map((rec) => {
              const src = objectUrls.get(rec.id) || '';
              return (
                <div
                  key={rec.id}
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
                >
                  <div className="flex items-start justify-between gap-gutter-md">
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-title text-title-md text-on-surface truncate">
                        {rec.name}
                      </span>
                      <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                        {formatBytes(rec.size)} • {rec.uploadedAt}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteRecording(rec)}
                      aria-label={`Delete ${rec.name}`}
                      className="p-gutter-xs rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container shrink-0"
                    >
                      <span className="material-symbols-outlined text-headline-md">delete</span>
                    </button>
                  </div>
                  <audio controls className="w-full" src={src || undefined} />
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
