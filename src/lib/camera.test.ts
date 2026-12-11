import { startCamera, stopCamera, cameraErrorText, INSECURE_CONTEXT_MESSAGE } from './camera';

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

test('missing mediaDevices maps to the localhost/HTTPS secure-context message', async () => {
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: undefined,
  });
  let caught: unknown;
  try {
    await startCamera();
  } catch (error) {
    caught = error;
  }
  const text = cameraErrorText(caught);
  expect(text).toBe(INSECURE_CONTEXT_MESSAGE);
  expect(text).toContain('localhost');
  expect(text).toContain('HTTPS');
  expect(text).toMatch(/tekan "Coba Lagi"\.$/);
});

test('non-secure context is detected before requesting, but injected devices bypass', async () => {
  const stream = { getTracks: () => [] } as unknown as MediaStream;
  const getUserMedia = vi.fn(async () => stream);
  Object.defineProperty(window, 'isSecureContext', { configurable: true, value: false });
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia },
  });
  try {
    let caught: unknown;
    try {
      await startCamera();
    } catch (error) {
      caught = error;
    }
    expect(getUserMedia).not.toHaveBeenCalled();
    expect(cameraErrorText(caught)).toContain('localhost');
    expect(cameraErrorText(caught)).toContain('HTTPS');

    // Injected devices bypass the secure-context guard entirely.
    await expect(
      startCamera({ getUserMedia } as unknown as MediaDevices),
    ).resolves.toBe(stream);
    expect(getUserMedia).toHaveBeenCalledTimes(1);
  } finally {
    Object.defineProperty(window, 'isSecureContext', { configurable: true, value: true });
    Object.defineProperty(navigator, 'mediaDevices', {
      configurable: true,
      value: undefined,
    });
  }
});

test('error text names the fix for permission and missing-camera cases', () => {
  expect(cameraErrorText(new DOMException('x', 'NotAllowedError'))).toContain('Izinkan kamera');
  expect(cameraErrorText(new DOMException('x', 'NotFoundError'))).toContain('tidak menemukan kamera');
  expect(cameraErrorText(new Error('boom'))).toContain('Coba Lagi');
});
