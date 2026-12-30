export default function MembersTab({ members, onAddMember, onEditMember, onDeleteMember }) {
  return (
    <div
      role="tabpanel"
      id="panel-members"
      aria-labelledby="tab-members"
      tabIndex={0}
      className="pt-gutter-lg flex flex-col gap-gutter-md"
    >
      <div className="flex items-center justify-between gap-gutter-md">
        <h2 className="font-headline text-headline-md text-on-surface">Members</h2>
        <button
          type="button"
          onClick={onAddMember}
          className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary transition-opacity duration-state-change ease-state-change"
        >
          <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
            add
          </span>
          <span className="font-label text-label-lg">Add member</span>
        </button>
      </div>

      {members.length === 0 ? (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
          <p className="font-body text-body-md text-on-surface-variant">
            No members in this group yet.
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
                  Name
                </th>
                <th
                  scope="col"
                  className="px-gutter-md py-gutter-sm font-label text-label-sm text-on-surface-variant"
                >
                  Role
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
              {members.map((member) => (
                <tr
                  key={member.id}
                  className="hover:bg-surface-container-low transition-colors duration-state-change ease-state-change"
                >
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface">
                    {member.name}
                  </td>
                  <td className="px-gutter-md py-gutter-sm font-body text-body-md text-on-surface-variant">
                    {member.role}
                  </td>
                  <td className="px-gutter-md py-gutter-sm text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onEditMember(member)}
                      aria-label={`Edit ${member.name}`}
                      className="p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                    >
                      <span className="material-symbols-outlined text-headline-md">edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteMember(member)}
                      aria-label={`Remove ${member.name}`}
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
