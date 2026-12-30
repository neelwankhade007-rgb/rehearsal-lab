import { useRef, useState } from 'react';
import { formatBytes } from '../utils/format';
import RecordingFeedback from './RecordingFeedback';

export default function RecordingCard({
  groupId,
  sessionId,
  recording,
  audioSrc,
  onDeleteRecording,
  onRequestDeleteFeedback,
}) {
  const audioRef = useRef(null);
  const [currentTime, setCurrentTime] = useState(0);

  function handleSeek(seconds) {
    const audio = audioRef.current;
    if (!audio) return;
    const target = Number.isFinite(seconds) && seconds >= 0 ? seconds : 0;
    audio.currentTime = target;
    setCurrentTime(target);
  }

  const displayName = recording.original_filename ?? recording.name;
  const displaySize = recording.file_size ?? recording.size;
  const displayDate = recording.uploaded_at ?? recording.uploadedAt;

  return (
    <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
      <div className="flex items-start justify-between gap-gutter-md">
        <div className="flex flex-col gap-gutter-xs min-w-0">
          <span className="font-title text-title-md text-on-surface truncate">
            {displayName}
          </span>
          <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
            {formatBytes(displaySize)} • {displayDate}
          </span>
        </div>
        <button
          type="button"
          onClick={() => onDeleteRecording(recording)}
          aria-label={`Delete ${displayName}`}
          className="p-gutter-xs rounded text-on-surface-variant hover:bg-error-container hover:text-on-error-container shrink-0"
        >
          <span className="material-symbols-outlined text-headline-md">delete</span>
        </button>
      </div>

      <audio
        ref={audioRef}
        controls
        className="w-full"
        src={audioSrc || undefined}
        onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onSeeked={(e) => setCurrentTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => setCurrentTime(e.currentTarget.currentTime)}
      />

      {Number.isInteger(Number(groupId)) &&
        Number.isInteger(Number(sessionId)) &&
        Number.isInteger(Number(recording.id)) && (
          <RecordingFeedback
            groupId={groupId}
            sessionId={sessionId}
            recordingId={recording.id}
            currentTime={currentTime}
            onSeek={handleSeek}
            onRequestDelete={onRequestDeleteFeedback}
          />
        )}
    </div>
  );
}
