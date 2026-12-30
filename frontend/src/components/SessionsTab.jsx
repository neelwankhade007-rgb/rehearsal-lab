import { formatDateTime, statusBadgeClasses } from '../utils/format';

export default function SessionsTab({
  sessions,
  onCreateSession,
  onOpenSession,
  onEditSession,
  onDeleteSession,
}) {
  return (
    <div
      role="tabpanel"
      id="panel-sessions"
      aria-labelledby="tab-sessions"
      tabIndex={0}
      className="pt-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Rehearsal sessions</h2>
        <button
          type="button"
          onClick={onCreateSession}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-opacity duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Create session</span>
        </button>
      </div>

      {sessions.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p className="font-body text-body-md text-on-surface-variant">
            No rehearsal sessions scheduled for this group yet.
          </p>
        </div>
      ) : (
        <div className="w-full overflow-x-auto bg-surface-container-lowest border border-outline-variant rounded-md">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline-variant bg-surface-container-low">
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                >
                  Title
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                >
                  Scheduled date &amp; time
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                >
                  Status
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm text-right font-label text-label-sm text-on-surface-variant"
                >
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {sessions.map((session) => (
                <tr
                  key={session.id}
                  className="hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">
                    <button
                      type="button"
                      onClick={() => onOpenSession(session.id)}
                      className="font-label text-label-lg text-primary hover:underline text-left"
                    >
                      {session.title}
                    </button>
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    {formatDateTime(session.scheduled_at ?? session.scheduledAt)}
                  </td>
                  <td className="px-gutter-md py-gutter-sm">
                    <span
                      className={`inline-block px-gutter-sm py-gutter-xs rounded-sm font-label text-label-sm capitalize ${statusBadgeClasses(
                        session.status
                      )}`}
                    >
                      {session.status}
                    </span>
                  </td>
                  <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEditSession(session)}
                      aria-label={`Edit ${session.title}`}
                      className="p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-headline-md">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteSession(session)}
                      aria-label={`Delete ${session.title}`}
                      className="p-gutter-xs rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                    >
                      <span className="material-symbols-outlined text-headline-md">delete</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
