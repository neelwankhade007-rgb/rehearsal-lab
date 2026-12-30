const STORAGE_KEY = 'rehearsal_lab_state_v1';

export const DEFAULT_STATE = {
  groups: [],
  selectedGroupId: null,
  selectedSessionId: null,
  activeTab: 'members',
};

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_STATE };
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.groups)) {
      return {
        groups: parsed.groups,
        selectedGroupId: parsed.selectedGroupId ?? null,
        selectedSessionId: parsed.selectedSessionId ?? null,
        activeTab: parsed.activeTab === 'sessions' ? 'sessions' : 'members',
      };
    }
  } catch {
    // Fall back to empty state if storage is unreadable
  }
  return { ...DEFAULT_STATE };
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota or access errors
  }
}
