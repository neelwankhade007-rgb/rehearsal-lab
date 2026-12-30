import MembersTab from './MembersTab';
import SessionsTab from './SessionsTab';

export default function GroupDetailsView({
  group,
  activeTab,
  onTabChange,
  onEditGroup,
  onDeleteGroup,
  onAddMember,
  onEditMember,
  onDeleteMember,
  onCreateSession,
  onOpenSession,
  onEditSession,
  onDeleteSession,
}) {
  const isMembers = activeTab === 'members';

  return (
    <section className="flex flex-col gap-gutter-lg">
      <header className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg flex flex-col sm:flex-row sm:items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <h1 className="font-headline text-headline-lg text-on-surface text-balance">
            {group.name}
          </h1>
          <p className="font-body text-body-md text-on-surface-variant text-pretty max-w-prose">
            {group.description || 'No description provided.'}
          </p>
        </div>
        <div className="flex items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={onEditGroup}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-surface-container-lowest text-on-surface border border-outline-variant hover:bg-surface-container-low focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
          >
            <span className="font-label text-label-lg">Edit group</span>
          </button>
          <button
            type="button"
            onClick={onDeleteGroup}
            aria-label="Delete group"
            className="inline-flex items-center justify-center p-gutter-sm rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-error-container hover:text-on-error-container hover:border-error focus-visible:outline focus-visible:outline-2 focus-visible:outline-error transition-colors duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-md">delete</span>
          </button>
        </div>
      </header>

      <div className="w-full">
        <div
          role="tablist"
          aria-label="Group sections"
          className="flex items-center gap-gutter-lg border-b border-outline-variant"
        >
          <button
            role="tab"
            id="tab-members"
            type="button"
            aria-selected={isMembers}
            aria-controls="panel-members"
            tabIndex={isMembers ? 0 : -1}
            onClick={() => onTabChange('members')}
            className={
              isMembers
                ? 'pb-gutter-sm border-b-2 border-primary text-primary font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change'
                : 'pb-gutter-sm border-b-2 border-transparent text-on-surface-variant hover:text-on-surface font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change'
            }
          >
            Members
          </button>
          <button
            role="tab"
            id="tab-sessions"
            type="button"
            aria-selected={!isMembers}
            aria-controls="panel-sessions"
            tabIndex={!isMembers ? 0 : -1}
            onClick={() => onTabChange('sessions')}
            className={
              !isMembers
                ? 'pb-gutter-sm border-b-2 border-primary text-primary font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change'
                : 'pb-gutter-sm border-b-2 border-transparent text-on-surface-variant hover:text-on-surface font-label text-label-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change'
            }
          >
            Sessions
          </button>
        </div>

        {isMembers ? (
          <MembersTab
            members={group.members || []}
            onAddMember={onAddMember}
            onEditMember={onEditMember}
            onDeleteMember={onDeleteMember}
          />
        ) : (
          <SessionsTab
            sessions={group.sessions || []}
            onCreateSession={onCreateSession}
            onOpenSession={onOpenSession}
            onEditSession={onEditSession}
            onDeleteSession={onDeleteSession}
          />
        )}
      </div>
    </section>
  );
}
