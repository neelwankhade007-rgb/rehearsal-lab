export default function Sidebar({
  groups,
  selectedGroupId,
  isMobileOpen,
  onCloseMobile,
  onSelectGroup,
  onCreateGroup,
  onGoHome,
  showCreateButton = true,
}) {
  const asideClasses = isMobileOpen
    ? 'flex fixed inset-y-0 left-0 z-40 w-64 md:static shrink-0 flex-col bg-surface-container-low border-r border-outline-variant min-h-screen'
    : 'hidden md:flex md:w-64 shrink-0 flex-col bg-surface-container-low border-r border-outline-variant min-h-screen';

  return (
    <aside aria-label="Groups navigation" className={asideClasses}>
      <div className="px-gutter-lg py-gutter-md border-b border-outline-variant flex items-center justify-between">
        <button
          type="button"
          onClick={onGoHome}
          className="font-headline text-headline-md text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary rounded text-left"
        >
          Rehearsal Lab
        </button>
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onCloseMobile}
          className="md:hidden p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container"
        >
          <span className="material-symbols-outlined">close</span>
        </button>
      </div>

      <div className="p-gutter-md flex flex-col gap-gutter-sm flex-1">
        <div className="flex items-center justify-between px-gutter-xs">
          <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
            Groups
          </span>
          {showCreateButton && (
            <button
              type="button"
              aria-label="Create group"
              onClick={onCreateGroup}
              className="inline-flex items-center justify-center p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-colors duration-state-change ease-state-change"
            >
              <span className="material-symbols-outlined text-headline-md">add</span>
            </button>
          )}
        </div>

        <nav className="flex flex-col gap-gutter-xs" aria-label="Group list">
          {groups.length === 0 ? (
            <div className="px-gutter-sm py-gutter-md rounded border border-dashed border-outline-variant bg-surface-container-lowest text-center">
              <p className="font-body text-body-sm text-on-surface-variant">
                No groups yet.
              </p>
            </div>
          ) : (
            groups.map((group) => {
              const isActive = group.id === selectedGroupId;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => onSelectGroup(group.id)}
                  className={
                    isActive
                      ? 'w-full text-left px-gutter-sm py-gutter-sm rounded bg-primary-container text-on-primary-container font-label text-label-lg truncate transition-colors duration-state-change ease-state-change'
                      : 'w-full text-left px-gutter-sm py-gutter-sm rounded text-on-surface hover:bg-surface-container font-body text-body-md truncate transition-colors duration-state-change ease-state-change'
                  }
                >
                  {group.name}
                </button>
              );
            })
          )}
        </nav>
      </div>
    </aside>
  );
}
