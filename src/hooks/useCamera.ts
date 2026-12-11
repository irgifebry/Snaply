import { useEffect, useRef, useState, type RefObject } from 'react';
import { cameraErrorText, startCamera, stopCamera } from '../lib/camera';

export interface UseCameraResult {
  videoRef: RefObject<HTMLVideoElement | null>;
  status: 'requesting' | 'live' | 'error';
  errorText: string | null;
  retry: () => void;
}

export function useCamera(): UseCameraResult {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [status, setStatus] = useState<'requesting' | 'live' | 'error'>('requesting');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    let stream: MediaStream | null = null;

    setStatus('requesting');
    setErrorText(null);

    startCamera()
      .then((startedStream) => {
        stream = startedStream;
        if (cancelled) {
          stopCamera(startedStream);
          return;
        }
        if (videoRef.current) {
          videoRef.current.srcObject = startedStream;
        }
        setStatus('live');
      })
      .catch((error: unknown) => {
        if (cancelled) {
          return;
        }
        setErrorText(cameraErrorText(error));
        setStatus('error');
      });

    return () => {
      cancelled = true;
      stopCamera(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [retryNonce]);

  const retry = () => {
    setRetryNonce((nonce) => nonce + 1);
  };

  return { videoRef, status, errorText, retry };
}
