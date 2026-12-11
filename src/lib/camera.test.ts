import { startCamera, stopCamera, cameraErrorText } from './camera';

test('startCamera requests the user-facing camera without audio', async () => {
  const stream = { getTracks: () => [] } as unknown as MediaStream;
  const getUserMedia = vi.fn(async () => stream);
  const result = await startCamera({ getUserMedia } as unknown as MediaDevices);
  expect(result).toBe(stream);
  expect(getUserMedia).toHaveBeenCalledWith({
    video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 960 } },
    audio: false,
  });
});

test('stopCamera stops all tracks', () => {
  const stop = vi.fn();
  stopCamera({ getTracks: () => [{ stop }] } as unknown as MediaStream);
  expect(stop).toHaveBeenCalledTimes(1);
  expect(() => stopCamera(null)).not.toThrow();
});

test('error text names the fix for permission and missing-camera cases', () => {
  expect(cameraErrorText(new DOMException('x', 'NotAllowedError'))).toContain('Izinkan kamera');
  expect(cameraErrorText(new DOMException('x', 'NotFoundError'))).toContain('tidak menemukan kamera');
  expect(cameraErrorText(new Error('boom'))).toContain('Coba Lagi');
});
