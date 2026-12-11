import { useEffect, useReducer, useRef, useState } from 'react';
import type { CapturedPhoto } from '../lib/camera';
import {
  initialSessionState,
  sessionReducer,
  type SessionState,
} from '../lib/sessionMachine';

export function useCaptureSession({
  photoCount,
  onCapture,
  onAbort,
}: {
  photoCount: number;
  onCapture: () => Promise<CapturedPhoto | null> | CapturedPhoto | null;
  // Called when a capture aborts the session (camera not ready / capture
  // failed). Not called for a user-initiated stop: the generation check below
  // discards in-flight captures after stop/reset.
  onAbort?: () => void;
}): {
  state: SessionState;
  photos: CapturedPhoto[];
  flashKey: number;
  start: () => void;
  stop: () => void;
  reset: () => void;
} {
  const [state, dispatch] = useReducer(sessionReducer, initialSessionState);
  const [photos, setPhotos] = useState<CapturedPhoto[]>([]);
  const [flashKey, setFlashKey] = useState(0);
  const generationRef = useRef(0);
  const captureGuardRef = useRef<string | null>(null);
  const onCaptureRef = useRef(onCapture);
  onCaptureRef.current = onCapture;
  const onAbortRef = useRef(onAbort);
  onAbortRef.current = onAbort;
  const photoCountRef = useRef(photoCount);
  photoCountRef.current = photoCount;

  const resetSession = () => {
    generationRef.current += 1;
    setPhotos([]);
    dispatch({ type: 'RESET' });
  };

  const start = () => {
    generationRef.current += 1;
    setPhotos([]);
    dispatch({ type: 'START', photoCount: photoCountRef.current });
  };

  const stop = () => {
    generationRef.current += 1;
    setPhotos([]);
    dispatch({ type: 'STOP' });
  };

  const reset = () => {
    resetSession();
  };

  // Switching templates discards any in-progress session.
  const prevPhotoCountRef = useRef(photoCount);
  useEffect(() => {
    if (prevPhotoCountRef.current !== photoCount) {
      prevPhotoCountRef.current = photoCount;
      resetSession();
    }
    // resetSession reads only refs/stable setters; run solely on photoCount change.
  }, [photoCount]);

  // Countdown ticker: one 1000 ms timeout per countdown state.
  useEffect(() => {
    if (state.phase !== 'countdown') {
      return;
    }
    const id = setTimeout(() => {
      dispatch({ type: 'TICK' });
    }, 1000);
    return () => clearTimeout(id);
  }, [state]);

  // Capture exactly once per slot when entering `capturing`.
  // No effect cleanup cancellation: StrictMode remounts re-run this effect,
  // and the per-slot guard (not cleanup) prevents a duplicate capture while
  // still letting the original in-flight capture complete.
  const capturingSlot = state.phase === 'capturing' ? state.slotIndex : undefined;
  useEffect(() => {
    if (capturingSlot === undefined) {
      return;
    }
    const generation = generationRef.current;
    const guardKey = `${generation}:${capturingSlot}`;
    if (captureGuardRef.current === guardKey) {
      return;
    }
    captureGuardRef.current = guardKey;

    (async () => {
      const photo = await onCaptureRef.current();
      if (generationRef.current !== generation) {
        return;
      }
      if (photo === null) {
        generationRef.current += 1;
        setPhotos([]);
        dispatch({ type: 'RESET' });
        onAbortRef.current?.();
        return;
      }
      setPhotos((prev) => [...prev, photo].slice(0, photoCountRef.current));
      setFlashKey((key) => key + 1);
      dispatch({ type: 'CAPTURED', photoCount: photoCountRef.current });
    })();
    // Re-run only when entering/leaving a capturing slot; generation + guard
    // above dedupe StrictMode double-effects for the same slot.
  }, [capturingSlot]);

  return { state, photos, flashKey, start, stop, reset };
}
