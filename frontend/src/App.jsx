import { useCallback, useEffect, useState } from 'react';
import ConfirmDialog from './components/ConfirmDialog';
import ErrorBanner from './components/ErrorBanner';
import GroupDetailsView from './components/GroupDetailsView';
import GroupDialog from './components/GroupDialog';
import MemberDialog from './components/MemberDialog';
import MobileHeader from './components/MobileHeader';
import SessionDetailView from './components/SessionDetailView';
import SessionDialog from './components/SessionDialog';
import Sidebar from './components/Sidebar';
import { api } from './services/api';

const SELECTION_KEY = 'rehearsal_lab_selection_v1';

function loadSelection() {
  try {
    const raw = localStorage.getItem(SELECTION_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function App() {
  const initialSelection = loadSelection();

  const [groups, setGroups] = useState([]);
  const [selectedGroupId, setSelectedGroupId] = useState(
    initialSelection.selectedGroupId ?? null
  );
  const [selectedSessionId, setSelectedSessionId] = useState(
    initialSelection.selectedSessionId ?? null
  );
  const [activeTab, setActiveTab] = useState(
    initialSelection.activeTab === 'sessions' ? 'sessions' : 'members'
  );
  const [view, setView] = useState(
    initialSelection.view === 'session' ? 'session' : 'group'
  );

  const [members, setMembers] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [recordings, setRecordings] = useState([]);

  const [loading, setLoading] = useState(true);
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

  useEffect(() => {
    try {
      localStorage.setItem(
        SELECTION_KEY,
        JSON.stringify({ selectedGroupId, selectedSessionId, activeTab, view })
      );
    } catch {
      // Ignore storage errors
    }
  }, [selectedGroupId, selectedSessionId, activeTab, view]);

  const loadGroups = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const data = await api.listGroups();
      setGroups(data);
      setSelectedGroupId((prev) =>
        data.some((g) => g.id === prev) ? prev : data[0]?.id ?? null
      );
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load groups.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  const loadGroupDetails = useCallback(async (groupId) => {
    if (groupId == null) {
      setMembers([]);
      setSessions([]);
      return;
    }
    try {
      const [memberRows, sessionRows] = await Promise.all([
        api.listMembers(groupId),
        api.listSessions(groupId),
      ]);
      setMembers(memberRows);
      setSessions(sessionRows);
      setSelectedSessionId((prev) =>
        sessionRows.some((s) => s.id === prev) ? prev : null
      );
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load group details.');
    }
  }, []);

  useEffect(() => {
    loadGroupDetails(selectedGroupId);
  }, [selectedGroupId, loadGroupDetails]);

  const loadRecordings = useCallback(async (groupId, sessionId) => {
    if (groupId == null || sessionId == null) {
      setRecordings([]);
      return;
    }
    try {
      const rows = await api.listRecordings(groupId, sessionId);
      setRecordings(rows);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to load recordings.');
    }
  }, []);

  useEffect(() => {
    if (view === 'session') {
      loadRecordings(selectedGroupId, selectedSessionId);
    }
  }, [view, selectedGroupId, selectedSessionId, loadRecordings]);

  const selectedGroup =
    groups.find((g) => g.id === selectedGroupId) ?? groups[0] ?? null;
  const selectedSessionBase =
    sessions.find((s) => s.id === selectedSessionId) ?? null;

  const groupWithDetails = selectedGroup
    ? { ...selectedGroup, members, sessions }
    : null;
  const sessionWithRecordings = selectedSessionBase
    ? { ...selectedSessionBase, recordings }
    : null;

  function handleSelectGroup(groupId) {
    setSelectedGroupId(groupId);
    setSelectedSessionId(null);
    setView('group');
    setIsMobileMenuOpen(false);
    setErrorMessage('');
  }

  async function handleSaveGroup({ name, description }) {
    setErrorMessage('');
    try {
      if (groupDialogState.target) {
        const updated = await api.updateGroup(groupDialogState.target.id, {
          name,
          description,
        });
        setGroups((prev) => prev.map((g) => (g.id === updated.id ? updated : g)));
      } else {
        const created = await api.createGroup({ name, description });
        setGroups((prev) => [...prev, created]);
        setSelectedGroupId(created.id);
        setSelectedSessionId(null);
        setActiveTab('members');
        setView('group');
      }
      setGroupDialogState({ open: false, target: null });
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save group.');
    }
  }

  async function handleSaveMember({ name, role }) {
    if (!selectedGroup) return;
    setErrorMessage('');
    try {
      if (memberDialogState.target) {
        const updated = await api.updateMember(
          selectedGroup.id,
          memberDialogState.target.id,
          { name, role }
        );
        setMembers((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
      } else {
        const created = await api.createMember(selectedGroup.id, { name, role });
        setMembers((prev) => [...prev, created]);
      }
      setMemberDialogState({ open: false, target: null });
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save member.');
    }
  }

  async function handleSaveSession({ title, description, scheduledAt, status }) {
    if (!selectedGroup) return;
    setErrorMessage('');
    try {
      const scheduledIso = new Date(scheduledAt).toISOString();
      if (sessionDialogState.target) {
        const updated = await api.updateSession(
          selectedGroup.id,
          sessionDialogState.target.id,
          { title, description, scheduled_at: scheduledIso, status }
        );
        setSessions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
      } else {
        const created = await api.createSession(selectedGroup.id, {
          title,
          description,
          scheduled_at: scheduledIso,
        });
        setSessions((prev) => [...prev, created]);
      }
      setSessionDialogState({ open: false, target: null });
    } catch (err) {
      setErrorMessage(err.message || 'Unable to save session.');
    }
  }

  async function handleUploadRecording(file) {
    if (!selectedGroup || !selectedSessionBase) return;
    setErrorMessage('');
    try {
      await api.uploadRecording(selectedGroup.id, selectedSessionBase.id, file);
      await loadRecordings(selectedGroup.id, selectedSessionBase.id);
    } catch (err) {
      setErrorMessage(err.message || 'Unable to upload recording.');
    }
  }

  async function handleConfirmDelete() {
    const payload = confirmState.payload;
    if (!payload) return;
    setConfirmState({ open: false, title: '', message: '', payload: null });
    setErrorMessage('');

    try {
      if (payload.type === 'group') {
        await api.deleteGroup(payload.id);
        const remaining = groups.filter((g) => g.id !== payload.id);
        setGroups(remaining);
        setSelectedGroupId(remaining[0]?.id ?? null);
        setSelectedSessionId(null);
        setView('group');
      } else if (payload.type === 'member' && selectedGroup) {
        await api.deleteMember(selectedGroup.id, payload.id);
        setMembers((prev) => prev.filter((m) => m.id !== payload.id));
      } else if (payload.type === 'session' && selectedGroup) {
        await api.deleteSession(selectedGroup.id, payload.id);
        setSessions((prev) => prev.filter((s) => s.id !== payload.id));
        if (selectedSessionId === payload.id) {
          setSelectedSessionId(null);
        }
        if (view === 'session') {
          setView('group');
        }
      } else if (payload.type === 'recording' && selectedGroup && selectedSessionBase) {
        await api.deleteRecording(selectedGroup.id, selectedSessionBase.id, payload.id);
        setRecordings((prev) => prev.filter((r) => r.id !== payload.id));
      } else if (payload.type === 'feedback' && typeof payload.execute === 'function') {
        await payload.execute();
      }
    } catch (err) {
      setErrorMessage(err.message || 'Unable to delete record.');
    }
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <MobileHeader
        isMenuOpen={isMobileMenuOpen}
        onOpenMenu={() => setIsMobileMenuOpen(true)}
      />

      <Sidebar
        groups={groups}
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

          {loading ? (
            <section
              aria-live="polite"
              className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xl flex flex-col items-center justify-center gap-gutter-sm text-center"
            >
              <span
                className="material-symbols-outlined text-headline-lg text-on-surface-variant"
                aria-hidden="true"
              >
                hourglass_empty
              </span>
              <p className="font-body text-body-md text-on-surface-variant">
                Loading group details...
              </p>
            </section>
          ) : view === 'session' ? (
            <SessionDetailView
              groupId={selectedGroup?.id ?? null}
              session={sessionWithRecordings}
              onBack={() => {
                setView('group');
                setActiveTab('sessions');
              }}
              onEditSession={() =>
                setSessionDialogState({ open: true, target: selectedSessionBase })
              }
              onDeleteSession={() => {
                if (!selectedSessionBase) return;
                setConfirmState({
                  open: true,
                  title: 'Delete session?',
                  message: `Delete "${selectedSessionBase.title}" and its recordings?`,
                  payload: { type: 'session', id: selectedSessionBase.id },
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
          ) : !groupWithDetails ? (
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
              group={groupWithDetails}
              activeTab={activeTab}
              onTabChange={setActiveTab}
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
                setSelectedSessionId(sessionId);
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
