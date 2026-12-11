export interface CapturedPhoto {
  dataUrl: string;
  width: number;
  height: number;
}

export async function startCamera(devices?: MediaDevices): Promise<MediaStream> {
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

  if (name === 'NotAllowedError') {
    return 'Izin kamera ditolak. Izinkan kamera di browser. Izinkan akses kamera lalu tekan "Coba Lagi".';
  }

  if (name === 'NotFoundError' || name === 'OverconstrainedError') {
    return 'Kami tidak menemukan kamera yang tersedia. Izinkan akses kamera lalu tekan "Coba Lagi".';
  }

  return 'Terjadi kesalahan saat membuka kamera. Izinkan akses kamera lalu tekan "Coba Lagi".';
}
