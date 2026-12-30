const API_BASE = '/api';

export function feedbackBaseUrl(groupId, sessionId, recordingId) {
  return `${API_BASE}/groups/${groupId}/sessions/${sessionId}/recordings/${recordingId}/feedback`;
}

async function parseError(response) {
  let message = `Request failed (${response.status})`;
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string') {
      message = data.detail;
    } else if (Array.isArray(data?.detail) && data.detail.length > 0) {
      message = data.detail.map((err) => err.msg || String(err)).join(', ');
    }
  } catch {
    // Keep HTTP status fallback message when body is not JSON
  }
  return message;
}

export function sortFeedbackChronologically(items) {
  return [...items].sort((a, b) => {
    const diff = Number(a.timestamp_seconds) - Number(b.timestamp_seconds);
    if (diff !== 0) return diff;
    return Number(a.id) - Number(b.id);
  });
}

export async function fetchFeedback(groupId, sessionId, recordingId) {
  const response = await fetch(feedbackBaseUrl(groupId, sessionId, recordingId));
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  const data = await response.json();
  return sortFeedbackChronologically(Array.isArray(data) ? data : []);
}

export async function createFeedback(groupId, sessionId, recordingId, payload) {
  const response = await fetch(feedbackBaseUrl(groupId, sessionId, recordingId), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      timestamp_seconds: payload.timestamp_seconds,
      comment: payload.comment,
    }),
  });
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
}

export async function updateFeedback(groupId, sessionId, recordingId, feedbackId, payload) {
  const response = await fetch(
    `${feedbackBaseUrl(groupId, sessionId, recordingId)}/${feedbackId}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        timestamp_seconds: payload.timestamp_seconds,
        comment: payload.comment,
        is_resolved: payload.is_resolved,
      }),
    }
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
}

export async function deleteFeedback(groupId, sessionId, recordingId, feedbackId) {
  const response = await fetch(
    `${feedbackBaseUrl(groupId, sessionId, recordingId)}/${feedbackId}`,
    {
      method: 'DELETE',
    }
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
}

export async function updateFeedbackStatus(
  groupId,
  sessionId,
  recordingId,
  feedbackId,
  isResolved
) {
  const response = await fetch(
    `${feedbackBaseUrl(groupId, sessionId, recordingId)}/${feedbackId}/status`,
    {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_resolved: Boolean(isResolved) }),
    }
  );
  if (!response.ok) {
    throw new Error(await parseError(response));
  }
  return response.json();
}
