const API_BASE = '/api';

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE}${path}`, options);
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const data = await response.json();
      if (typeof data?.detail === 'string') {
        message = data.detail;
      } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
        message = data.detail
          .map((err) => {
            const loc = Array.isArray(err.loc) ? err.loc.slice(1).join('.') : '';
            return loc ? `${loc}: ${err.msg}` : err.msg || String(err);
          })
          .join(', ');
      }
    } catch {
      // Keep status fallback when body is not JSON
    }
    throw new Error(message);
  }
  return response.json();
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

export const api = {
  // Groups
  listGroups: () => request('/groups'),
  createGroup: (payload) => request('/groups', jsonOptions('POST', payload)),
  updateGroup: (groupId, payload) =>
    request(`/groups/${groupId}`, jsonOptions('PUT', payload)),
  deleteGroup: (groupId) => request(`/groups/${groupId}`, { method: 'DELETE' }),

  // Members
  listMembers: (groupId) => request(`/groups/${groupId}/members`),
  createMember: (groupId, payload) =>
    request(`/groups/${groupId}/members`, jsonOptions('POST', payload)),
  updateMember: (groupId, memberId, payload) =>
    request(`/groups/${groupId}/members/${memberId}`, jsonOptions('PUT', payload)),
  deleteMember: (groupId, memberId) =>
    request(`/groups/${groupId}/members/${memberId}`, { method: 'DELETE' }),

  // Sessions
  listSessions: (groupId) => request(`/groups/${groupId}/sessions`),
  createSession: (groupId, payload) =>
    request(`/groups/${groupId}/sessions`, jsonOptions('POST', payload)),
  updateSession: (groupId, sessionId, payload) =>
    request(`/groups/${groupId}/sessions/${sessionId}`, jsonOptions('PUT', payload)),
  deleteSession: (groupId, sessionId) =>
    request(`/groups/${groupId}/sessions/${sessionId}`, { method: 'DELETE' }),

  // Recordings
  listRecordings: (groupId, sessionId) =>
    request(`/groups/${groupId}/sessions/${sessionId}/recordings`),
  uploadRecording: (groupId, sessionId, file) => {
    const formData = new FormData();
    formData.append('file', file);
    return request(`/groups/${groupId}/sessions/${sessionId}/recordings`, {
      method: 'POST',
      body: formData,
    });
  },
  deleteRecording: (groupId, sessionId, recordingId) =>
    request(`/groups/${groupId}/sessions/${sessionId}/recordings/${recordingId}`, {
      method: 'DELETE',
    }),
};
