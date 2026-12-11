import { useEffect, useRef, type RefObject } from 'react';
import type { TemplateDefinition } from '../types/template';
import type { SessionState } from '../lib/sessionMachine';

export type CameraStatus = 'requesting' | 'live' | 'error';

export interface CameraStageProps {
  videoRef: RefObject<HTMLVideoElement | null>;
  cameraStatus: CameraStatus;
  errorText: string | null;
  template: TemplateDefinition;
  session: SessionState;
  flashKey: number;
  onStart: () => void;
  onStop: () => void;
  onRetry: () => void;
}

export function CameraStage({
  videoRef,
  cameraStatus,
  errorText,
  template,
  session,
  flashKey,
  onStart,
  onStop,
  onRetry,
}: CameraStageProps) {
  const isLive = cameraStatus === 'live';
  const isDone = session.phase === 'done';

  const slotIndex =
    session.phase === 'countdown' || session.phase === 'capturing' ? session.slotIndex : 0;
  const slot = template.slots[slotIndex] ?? template.slots[0];
  const slotAspect = slot
    ? (slot.width * template.canvas.width) / (slot.height * template.canvas.height)
    : 4 / 3;

  // Keyboard focus: "Mulai Foto" unmounts when the countdown starts, which
  // would drop focus to <body>. Move it to "Berhenti" on the
  // ready -> countdown(slot 0) transition only (not on later slots).
  const stopButtonRef = useRef<HTMLButtonElement | null>(null);
  const prevPhaseRef = useRef(session.phase);
  const countdownSlotIndex =
    session.phase === 'countdown' ? session.slotIndex : undefined;
  useEffect(() => {
    if (
      prevPhaseRef.current === 'ready' &&
      session.phase === 'countdown' &&
      countdownSlotIndex === 0
    ) {
      stopButtonRef.current?.focus();
    }
    prevPhaseRef.current = session.phase;
  }, [session.phase, countdownSlotIndex]);

  return (
    <div className="panel camera-stage-panel">
      <div className="camera-stage">
        {/* Always mounted so useCamera can assign srcObject to videoRef;
            hidden with CSS (visibility) whenever the camera is not live. */}
        <video
          ref={videoRef}
          className={isLive ? 'camera-video' : 'camera-video camera-video-hidden'}
          autoPlay
          playsInline
          muted
        />

        {cameraStatus === 'requesting' && (
          <div className="camera-placeholder">
            <p>Menyiapkan kamera…</p>
          </div>
        )}

        {cameraStatus === 'error' && (
          <div className="camera-placeholder">
            {errorText ? <p>{errorText}</p> : null}
            <button type="button" className="booth-button" onClick={onRetry}>
              Coba Lagi
            </button>
          </div>
        )}

        {isLive && !isDone && slot && (
          <div
            className="camera-guide"
            aria-hidden="true"
            style={{
              aspectRatio: `${slotAspect}`,
              width: `min(86%, calc(86cqh * ${slotAspect}))`,
              maxWidth: '86%',
              maxHeight: '86%',
            }}
          />
        )}

        {session.phase === 'countdown' && (
          <div className="camera-countdown" aria-live="polite">
            {/* Stable text node: React updates the text in place each second
                so screen readers announce the change without a remount.
                The visible pop animation lives on the decorative layer. */}
            <span className="sr-only">{session.secondsLeft}</span>
            <span
              key={session.secondsLeft}
              className="camera-countdown-number"
              aria-hidden="true"
            >
              {session.secondsLeft}
            </span>
          </div>
        )}

        {flashKey > 0 && <div key={flashKey} className="camera-flash" aria-hidden="true" />}
      </div>

      <div className="camera-controls">
        {session.phase === 'ready' && (
          <button
            type="button"
            className="booth-button booth-button-primary"
            disabled={!isLive}
            onClick={onStart}
          >
            Mulai Foto
          </button>
        )}
        {(session.phase === 'countdown' || session.phase === 'capturing') && (
          <button
            type="button"
            ref={stopButtonRef}
            className="booth-button"
            onClick={onStop}
          >
            Berhenti
          </button>
        )}
      </div>
    </div>
  );
}
