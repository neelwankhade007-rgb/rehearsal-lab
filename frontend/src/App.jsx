import { useEffect, useRef, useState } from 'react';
import ConfirmDialog from './components/ConfirmDialog';
import ErrorBanner from './components/ErrorBanner';
import GroupDetailsView from './components/GroupDetailsView';
import GroupDialog from './components/GroupDialog';
import MemberDialog from './components/MemberDialog';
import MobileHeader from './components/MobileHeader';
import SessionDetailView from './components/SessionDetailView';
import SessionDialog from './components/SessionDialog';
import Sidebar from './components/Sidebar';
import { loadState, saveState } from './services/storage';

export default function App() {
  const [state, setState] = useState(() => loadState());
  const [view, setView] = useState('group');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const [groupDialogState, setGroupDialogState] = useState({ open: false, target: null });
  const [memberDialogState, setMemberDialogState] = useState({ open: false, target: null });
  const [sessionDialogState, setSessionDialogState] = useState({ open: false, target: null });
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: '',
    message: '',
    payload: null,
  });

  const objectUrlsRef = useRef(new Map());

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    const urls = objectUrlsRef.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const selectedGroup =
    state.groups.find((g) => g.id === state.selectedGroupId) ?? state.groups[0] ?? null;

  const selectedSession =
    selectedGroup?.sessions?.find((s) => s.id === state.selectedSessionId) ?? null;

  function handleSelectGroup(groupId) {
    setState((prev) => ({
      ...prev,
      selectedGroupId: groupId,
      selectedSessionId: null,
    }));
    setView('group');
    setIsMobileMenuOpen(false);
    setErrorMessage('');
  }

  function handleSaveGroup({ name, description }) {
    if (groupDialogState.target) {
      const targetId = groupDialogState.target.id;
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === targetId ? { ...g, name, description } : g
        ),
      }));
    } else {
      const newGroup = {
        id: `grp_${Date.now()}`,
        name,
        description,
        members: [],
        sessions: [],
      };
      setState((prev) => ({
        ...prev,
        groups: [...prev.groups, newGroup],
        selectedGroupId: newGroup.id,
        selectedSessionId: null,
        activeTab: 'members',
      }));
      setView('group');
    }
    setGroupDialogState({ open: false, target: null });
  }

  function handleSaveMember({ name, role }) {
    if (!selectedGroup) return;
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== selectedGroup.id) return g;
        const members = g.members || [];
        if (memberDialogState.target) {
          return {
            ...g,
            members: members.map((m) =>
              m.id === memberDialogState.target.id ? { ...m, name, role } : m
            ),
          };
        }
        return {
          ...g,
          members: [...members, { id: `mem_${Date.now()}`, name, role }],
        };
      }),
    }));
    setMemberDialogState({ open: false, target: null });
  }

  function handleSaveSession({ title, description, scheduledAt, status }) {
    if (!selectedGroup) return;
    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== selectedGroup.id) return g;
        const sessions = g.sessions || [];
        if (sessionDialogState.target) {
          return {
            ...g,
            sessions: sessions.map((s) =>
              s.id === sessionDialogState.target.id
                ? { ...s, title, description, scheduledAt, status }
                : s
            ),
          };
        }
        return {
          ...g,
          sessions: [
            ...sessions,
            {
              id: `ses_${Date.now()}`,
              title,
              description,
              scheduledAt,
              status,
              recordings: [],
            },
          ],
        };
      }),
    }));
    setSessionDialogState({ open: false, target: null });
  }

  function handleUploadRecording(file) {
    if (!selectedGroup || !selectedSession) return;
    if (!file.type.startsWith('audio/')) {
      setErrorMessage('Please select a valid audio file.');
      return;
    }

    const recId = `rec_${Date.now()}`;
    objectUrlsRef.current.set(recId, URL.createObjectURL(file));

    const newRecording = {
      id: recId,
      name: file.name,
      size: file.size,
      uploadedAt: new Date().toLocaleString(undefined, {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
    };

    setState((prev) => ({
      ...prev,
      groups: prev.groups.map((g) => {
        if (g.id !== selectedGroup.id) return g;
        return {
          ...g,
          sessions: (g.sessions || []).map((s) =>
            s.id === selectedSession.id
              ? { ...s, recordings: [...(s.recordings || []), newRecording] }
              : s
          ),
        };
      }),
    }));
    setErrorMessage('');
  }

  function handleConfirmDelete() {
    const payload = confirmState.payload;
    if (!payload) return;

    if (payload.type === 'group') {
      setState((prev) => {
        const remaining = prev.groups.filter((g) => g.id !== payload.id);
        return {
          ...prev,
          groups: remaining,
          selectedGroupId: remaining[0]?.id ?? null,
          selectedSessionId: null,
        };
      });
      setView('group');
    } else if (payload.type === 'member' && selectedGroup) {
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === selectedGroup.id
            ? { ...g, members: (g.members || []).filter((m) => m.id !== payload.id) }
            : g
        ),
      }));
    } else if (payload.type === 'session' && selectedGroup) {
      setState((prev) => ({
        ...prev,
        selectedSessionId:
          prev.selectedSessionId === payload.id ? null : prev.selectedSessionId,
        groups: prev.groups.map((g) =>
          g.id === selectedGroup.id
            ? { ...g, sessions: (g.sessions || []).filter((s) => s.id !== payload.id) }
            : g
        ),
      }));
      if (view === 'session') {
        setView('group');
      }
    } else if (payload.type === 'recording' && selectedGroup && selectedSession) {
      const existingUrl = objectUrlsRef.current.get(payload.id);
      if (existingUrl) {
        URL.revokeObjectURL(existingUrl);
        objectUrlsRef.current.delete(payload.id);
      }
      setState((prev) => ({
        ...prev,
        groups: prev.groups.map((g) => {
          if (g.id !== selectedGroup.id) return g;
          return {
            ...g,
            sessions: (g.sessions || []).map((s) =>
              s.id === selectedSession.id
                ? {
                    ...s,
                    recordings: (s.recordings || []).filter((r) => r.id !== payload.id),
                  }
                : s
            ),
          };
        }),
      }));
    } else if (payload.type === 'feedback' && typeof payload.execute === 'function') {
      payload.execute();
    }

    setConfirmState({ open: false, title: '', message: '', payload: null });
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <MobileHeader
        isMenuOpen={isMobileMenuOpen}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
      />

      <Sidebar
        groups={state.groups}
        selectedGroupId={selectedGroup?.id ?? null}
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
        onSelectGroup={handleSelectGroup}
        onCreateGroup={() => setGroupDialogState({ open: true, target: null })}
        onGoHome={() => {
          setView('group');
          setIsMobileMenuOpen(false);
        }}
        showCreateButton={view === 'group'}
      />

      <main className="flex-1 min-w-0 bg-surface p-gutter-md md:p-gutter-xl">
        <div className="max-w-5xl mx-auto flex flex-col gap-gutter-lg">
          <ErrorBanner message={errorMessage} onDismiss={() => setErrorMessage('')} />

          {view === 'session' ? (
            <SessionDetailView
              groupId={selectedGroup?.id ?? null}
              session={selectedSession}
              objectUrls={objectUrlsRef.current}
              onBack={() => {
                setView('group');
                setState((prev) => ({ ...prev, activeTab: 'sessions' }));
              }}
              onEditSession={() =>
                setSessionDialogState({ open: true, target: selectedSession })
              }
              onDeleteSession={() => {
                if (!selectedSession) return;
                setConfirmState({
                  open: true,
                  title: 'Delete session?',
                  message: `Delete "${selectedSession.title}" and its recordings?`,
                  payload: { type: 'session', id: selectedSession.id },
                });
              }}
              onUploadRecording={handleUploadRecording}
              onDeleteRecording={(rec) =>
                setConfirmState({
                  open: true,
                  title: 'Delete recording?',
                  message: `Delete "${rec.original_filename ?? rec.name}" from this session?`,
                  payload: { type: 'recording', id: rec.id },
                })
              }
              onRequestDeleteFeedback={(item, execute) =>
                setConfirmState({
                  open: true,
                  title: 'Delete feedback?',
                  message: `Delete feedback "${item.comment}"?`,
                  payload: { type: 'feedback', id: item.id, execute },
                })
              }
            />
          ) : !selectedGroup ? (
            <section className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center gap-gutter-md text-center">
              <div className="w-10 h-10 rounded-md bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant">
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  groups
                </span>
              </div>
              <div className="flex flex-col gap-gutter-xs max-w-md">
                <h1 className="font-headline text-headline-lg text-on-surface text-balance">
                  No groups available
                </h1>
                <p className="font-body text-body-md text-on-surface-variant text-pretty">
                  Create a group to manage its members, schedule rehearsal sessions, and store
                  session recordings.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGroupDialogState({ open: true, target: null })}
                className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-opacity duration-state-change ease-state-change"
              >
                <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
                  add
                </span>
                <span className="font-label text-label-lg">Create group</span>
              </button>
            </section>
          ) : (
            <GroupDetailsView
              group={selectedGroup}
              activeTab={state.activeTab}
              onTabChange={(tab) => setState((prev) => ({ ...prev, activeTab: tab }))}
              onEditGroup={() =>
                setGroupDialogState({ open: true, target: selectedGroup })
              }
              onDeleteGroup={() =>
                setConfirmState({
                  open: true,
                  title: 'Delete group?',
                  message: `Delete "${selectedGroup.name}" and all its members and sessions?`,
                  payload: { type: 'group', id: selectedGroup.id },
                })
              }
              onAddMember={() => setMemberDialogState({ open: true, target: null })}
              onEditMember={(member) =>
                setMemberDialogState({ open: true, target: member })
              }
              onDeleteMember={(member) =>
                setConfirmState({
                  open: true,
                  title: 'Remove member?',
                  message: `Remove "${member.name}" from this group?`,
                  payload: { type: 'member', id: member.id },
                })
              }
              onCreateSession={() => setSessionDialogState({ open: true, target: null })}
              onOpenSession={(sessionId) => {
                setState((prev) => ({ ...prev, selectedSessionId: sessionId }));
                setView('session');
              }}
              onEditSession={(session) =>
                setSessionDialogState({ open: true, target: session })
              }
              onDeleteSession={(session) =>
                setConfirmState({
                  open: true,
                  title: 'Delete session?',
                  message: `Delete "${session.title}" and its recordings?`,
                  payload: { type: 'session', id: session.id },
                })
              }
            />
          )}
        </div>
      </main>

      <GroupDialog
        open={groupDialogState.open}
        initialGroup={groupDialogState.target}
        onClose={() => setGroupDialogState({ open: false, target: null })}
        onSave={handleSaveGroup}
      />

      <MemberDialog
        open={memberDialogState.open}
        initialMember={memberDialogState.target}
        onClose={() => setMemberDialogState({ open: false, target: null })}
        onSave={handleSaveMember}
      />

      <SessionDialog
        open={sessionDialogState.open}
        initialSession={sessionDialogState.target}
        onClose={() => setSessionDialogState({ open: false, target: null })}
        onSave={handleSaveSession}
      />

      <ConfirmDialog
        open={confirmState.open}
        title={confirmState.title}
        message={confirmState.message}
        onCancel={() =>
          setConfirmState({ open: false, title: '', message: '', payload: null })
        }
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
