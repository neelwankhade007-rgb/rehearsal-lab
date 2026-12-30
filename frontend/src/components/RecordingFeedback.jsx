import { useCallback, useEffect, useState } from 'react';
import {
  createFeedback,
  deleteFeedback,
  fetchFeedback,
  sortFeedbackChronologically,
  updateFeedback,
  updateFeedbackStatus,
} from '../services/feedbackApi';
import { formatTimestamp, parseTimestampInput } from '../utils/format';

export default function RecordingFeedback({
  groupId,
  sessionId,
  recordingId,
  currentTime,
  onSeek,
  onRequestDelete,
}) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [comment, setComment] = useState('');
  const [validationError, setValidationError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [editingId, setEditingId] = useState(null);
  const [editComment, setEditComment] = useState('');
  const [editTimestamp, setEditTimestamp] = useState('');
  const [editError, setEditError] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);
  const [togglingId, setTogglingId] = useState(null);

  const loadFeedback = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await fetchFeedback(groupId, sessionId, recordingId);
      setItems(data);
    } catch (err) {
      setError(err.message || 'Unable to load feedback.');
    } finally {
      setLoading(false);
    }
  }, [groupId, sessionId, recordingId]);

  useEffect(() => {
    loadFeedback();
  }, [loadFeedback]);

  async function handleAddSubmit(e) {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) {
      setValidationError('Please enter a feedback comment.');
      return;
    }

    setValidationError('');
    setError('');
    setSubmitting(true);
    try {
      const timestampSeconds = Number(Math.max(0, currentTime || 0).toFixed(2));
      const created = await createFeedback(groupId, sessionId, recordingId, {
        timestamp_seconds: timestampSeconds,
        comment: trimmed,
      });
      setItems((prev) => sortFeedbackChronologically([...prev, created]));
      setComment('');
    } catch (err) {
      setError(err.message || 'Unable to add feedback.');
    } finally {
      setSubmitting(false);
    }
  }

  function startEditing(item) {
    setEditingId(item.id);
    setEditComment(item.comment);
    setEditTimestamp(formatTimestamp(item.timestamp_seconds));
    setEditError('');
  }

  function cancelEditing() {
    setEditingId(null);
    setEditComment('');
    setEditTimestamp('');
    setEditError('');
  }

  async function handleSaveEdit(e, item) {
    e.preventDefault();
    const trimmed = editComment.trim();
    if (!trimmed) {
      setEditError('Comment cannot be empty.');
      return;
    }

    const parsedSeconds = parseTimestampInput(editTimestamp);
    if (Number.isNaN(parsedSeconds)) {
      setEditError('Enter a valid timestamp in MM:SS format or seconds.');
      return;
    }

    setEditError('');
    setError('');
    setSavingEdit(true);
    try {
      const updated = await updateFeedback(groupId, sessionId, recordingId, item.id, {
        timestamp_seconds: parsedSeconds,
        comment: trimmed,
        is_resolved: item.is_resolved,
      });
      setItems((prev) =>
        sortFeedbackChronologically(prev.map((row) => (row.id === item.id ? updated : row)))
      );
      cancelEditing();
    } catch (err) {
      setEditError(err.message || 'Unable to update feedback.');
    } finally {
      setSavingEdit(false);
    }
  }

  async function handleToggleStatus(item) {
    setError('');
    setTogglingId(item.id);
    try {
      const updated = await updateFeedbackStatus(
        groupId,
        sessionId,
        recordingId,
        item.id,
        !item.is_resolved
      );
      setItems((prev) =>
        sortFeedbackChronologically(prev.map((row) => (row.id === item.id ? updated : row)))
      );
    } catch (err) {
      setError(err.message || 'Unable to update feedback status.');
    } finally {
      setTogglingId(null);
    }
  }

  async function executeDelete(feedbackId) {
    setError('');
    try {
      await deleteFeedback(groupId, sessionId, recordingId, feedbackId);
      setItems((prev) => prev.filter((row) => row.id !== feedbackId));
      if (editingId === feedbackId) cancelEditing();
    } catch (err) {
      setError(err.message || 'Unable to delete feedback.');
    }
  }

  return (
    <div className="pt-gutter-sm border-t border-outline-variant flex flex-col gap-gutter-sm">
      <div className="flex items-center justify-between gap-gutter-sm">
        <span className="font-label text-label-sm text-on-surface-variant uppercase tracking-wider">
          Feedback
        </span>
        {!loading && items.length > 0 && (
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {items.length}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-gutter-sm px-gutter-sm py-gutter-xs rounded border border-error bg-error-container text-on-error-container"
        >
          <span className="font-body text-body-sm">{error}</span>
          <div className="flex items-center gap-gutter-sm shrink-0">
            <button
              type="button"
              onClick={loadFeedback}
              className="font-label text-label-sm underline hover:opacity-80"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => setError('')}
              className="font-label text-label-sm underline hover:opacity-80"
            >
              Dismiss
            </button>
          </div>
        </div>
      )}

      <form onSubmit={handleAddSubmit} className="flex flex-col gap-gutter-xs">
        <div className="flex flex-col sm:flex-row gap-gutter-sm">
          <span
            aria-label="Current playback timestamp"
            className="inline-flex items-center justify-center px-gutter-sm py-gutter-sm rounded bg-surface-container-low border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums shrink-0"
          >
            {formatTimestamp(currentTime)}
          </span>
          <input
            type="text"
            value={comment}
            onChange={(e) => {
              setComment(e.target.value);
              if (validationError) setValidationError('');
            }}
            placeholder="Add feedback at current timestamp"
            aria-label="Feedback comment"
            className="flex-1 min-w-0 px-gutter-md py-gutter-sm rounded bg-surface-container-lowest border border-outline-variant text-on-surface placeholder:text-on-surface-variant font-body text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-primary text-on-primary hover:opacity-90 disabled:opacity-60 font-label text-label-lg shrink-0 transition-opacity duration-state-change ease-state-change"
          >
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              add_comment
            </span>
            <span>{submitting ? 'Adding...' : 'Add feedback'}</span>
          </button>
        </div>
        {validationError && (
          <p role="alert" className="font-body text-body-sm text-error">
            {validationError}
          </p>
        )}
      </form>

      {loading ? (
        <p className="font-body text-body-sm text-on-surface-variant py-gutter-xs">
          Loading feedback...
        </p>
      ) : items.length === 0 ? (
        <p className="font-body text-body-sm text-on-surface-variant py-gutter-xs">
          No feedback added for this recording yet.
        </p>
      ) : (
        <ul className="flex flex-col gap-gutter-xs">
          {items.map((item) => {
            const isEditing = editingId === item.id;
            const isResolved = Boolean(item.is_resolved);

            return (
              <li
                key={item.id}
                data-feedback-id={item.id}
                data-resolved={isResolved ? 'true' : 'false'}
                className={
                  isResolved
                    ? 'rounded border border-outline-variant bg-surface-container-low px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs'
                    : 'rounded border border-outline-variant bg-surface-container-lowest px-gutter-md py-gutter-sm flex flex-col gap-gutter-xs'
                }
              >
                {isEditing ? (
                  <form
                    onSubmit={(e) => handleSaveEdit(e, item)}
                    className="flex flex-col gap-gutter-xs"
                  >
                    <div className="flex flex-col sm:flex-row gap-gutter-sm">
                      <input
                        type="text"
                        value={editTimestamp}
                        onChange={(e) => {
                          setEditTimestamp(e.target.value);
                          if (editError) setEditError('');
                        }}
                        aria-label="Edit timestamp"
                        placeholder="MM:SS"
                        className="w-24 px-gutter-sm py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant font-mono text-mono-sm text-on-surface tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                      <input
                        type="text"
                        value={editComment}
                        onChange={(e) => {
                          setEditComment(e.target.value);
                          if (editError) setEditError('');
                        }}
                        aria-label="Edit feedback comment"
                        className="flex-1 min-w-0 px-gutter-sm py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant font-body text-body-md text-on-surface focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                      />
                      <div className="flex items-center gap-gutter-xs shrink-0">
                        <button
                          type="submit"
                          disabled={savingEdit}
                          className="px-gutter-sm py-gutter-xs rounded bg-primary text-on-primary hover:opacity-90 disabled:opacity-60 font-label text-label-sm"
                        >
                          {savingEdit ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEditing}
                          className="px-gutter-sm py-gutter-xs rounded bg-surface-container-lowest border border-outline-variant text-on-surface hover:bg-surface-container font-label text-label-sm"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    {editError && (
                      <p role="alert" className="font-body text-body-sm text-error">
                        {editError}
                      </p>
                    )}
                  </form>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-sm">
                    <div className="flex items-start gap-gutter-sm min-w-0">
                      <button
                        type="button"
                        onClick={() => onSeek(item.timestamp_seconds)}
                        aria-label={`Seek audio to ${formatTimestamp(item.timestamp_seconds)}`}
                        className={
                          isResolved
                            ? 'px-gutter-sm py-gutter-xs rounded-sm bg-surface-container text-on-surface-variant font-mono text-mono-sm tabular-nums hover:bg-surface-container-high shrink-0 transition-colors duration-state-change ease-state-change'
                            : 'px-gutter-sm py-gutter-xs rounded-sm bg-primary-container text-on-primary-container font-mono text-mono-sm tabular-nums hover:opacity-85 shrink-0 transition-opacity duration-state-change ease-state-change'
                        }
                      >
                        {formatTimestamp(item.timestamp_seconds)}
                      </button>
                      <div className="flex flex-col gap-gutter-xs min-w-0">
                        <p
                          className={
                            isResolved
                              ? 'font-body text-body-md text-on-surface-variant line-through break-words'
                              : 'font-body text-body-md text-on-surface break-words'
                          }
                        >
                          {item.comment}
                        </p>
                        {isResolved && (
                          <span className="inline-flex items-center gap-gutter-xs w-fit px-gutter-xs py-0.5 rounded-sm bg-surface-container text-on-surface-variant font-label text-label-sm">
                            Resolved
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-gutter-xs shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        disabled={togglingId === item.id}
                        onClick={() => handleToggleStatus(item)}
                        className="px-gutter-sm py-gutter-xs rounded border border-outline-variant bg-surface-container-lowest text-on-surface-variant hover:bg-surface-container hover:text-on-surface disabled:opacity-60 font-label text-label-sm transition-colors duration-state-change ease-state-change"
                      >
                        {isResolved ? 'Reopen' : 'Resolve'}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(item)}
                        aria-label="Edit feedback"
                        className="p-gutter-xs rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-headline-md">edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onRequestDelete
                            ? onRequestDelete(item, () => executeDelete(item.id))
                            : executeDelete(item.id)
                        }
                        aria-label="Delete feedback"
                        className="p-gutter-xs rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container"
                      >
                        <span className="material-symbols-outlined text-headline-md">delete</span>
                      </button>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
