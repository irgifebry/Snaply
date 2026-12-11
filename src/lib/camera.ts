export interface CapturedPhoto {
  dataUrl: string;
  width: number;
  height: number;
}

export const INSECURE_CONTEXT_ERROR_NAME = 'InsecureContextError';

export const INSECURE_CONTEXT_MESSAGE =
  'Kamera hanya bisa dibuka di halaman yang aman. Buka Snaply lewat localhost atau HTTPS (bukan file langsung), izinkan akses kamera, lalu tekan "Coba Lagi".';

function insecureContextError(): Error {
  const error = new Error(INSECURE_CONTEXT_MESSAGE);
  error.name = INSECURE_CONTEXT_ERROR_NAME;
  return error;
}

export async function startCamera(devices?: MediaDevices): Promise<MediaStream> {
  // Only the default-devices path is guarded: injected devices (tests, custom
  // embeddings) are the caller's responsibility. In a non-secure context
  // `navigator.mediaDevices` is undefined and requesting it would fall into
  // the generic permission branch — a dead end for "open the file directly".
  if (!devices) {
    const mediaDevices =
      typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
    const insecure = typeof window !== 'undefined' && window.isSecureContext === false;
    if (!mediaDevices?.getUserMedia || insecure) {
      throw insecureContextError();
    }
  }
  const mediaDevices = devices ?? navigator.mediaDevices;
  return mediaDevices.getUserMedia({
    video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  });
}

export function stopCamera(stream: MediaStream | null): void {
  stream?.getTracks().forEach((track) => track.stop());
}

export function capturePhoto(video: HTMLVideoElement, mirror = true): CapturedPhoto | null {
  try {
    const width = video.videoWidth || 1280;
    const height = video.videoHeight || 960;
    if (!width || !height) {
      return null;
    }

    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }

    if (mirror) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, width, height);

    return { dataUrl: canvas.toDataURL('image/png'), width, height };
  } catch {
    return null;
  }
}

export function cameraErrorText(error: unknown): string {
  const name =
    error !== null && typeof error === 'object' && 'name' in error
      ? String((error as { name: unknown }).name)
      : undefined;

  if (name === INSECURE_CONTEXT_ERROR_NAME) {
    return INSECURE_CONTEXT_MESSAGE;
  }

  if (name === 'NotAllowedError') {
    return 'Izin kamera ditolak. Izinkan kamera di browser. Izinkan akses kamera lalu tekan "Coba Lagi".';
  }

  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Kami tidak menemukan kamera yang tersedia. Izinkan akses kamera lalu tekan "Coba Lagi".';
  }

  return 'Terjadi kesalahan saat membuka kamera. Izinkan akses kamera lalu tekan "Coba Lagi".';
}
