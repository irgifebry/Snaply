import { act, fireEvent, render, screen } from '@testing-library/react';
import App from './App';

const mocks = vi.hoisted(() => ({
  capturePhoto: vi.fn(),
  exportTemplatePng: vi.fn(),
  downloadBlob: vi.fn(),
}));

vi.mock('./lib/camera', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/camera')>();
  return { ...actual, capturePhoto: mocks.capturePhoto };
});
vi.mock('./lib/renderTemplate', async (importOriginal) => {
  const actual = await importOriginal<typeof import('./lib/renderTemplate')>();
  return { ...actual, exportTemplatePng: mocks.exportTemplatePng, downloadBlob: mocks.downloadBlob };
});
vi.mock('./hooks/useCamera', () => ({
  useCamera: () => ({
    videoRef: { current: null },
    status: 'live',
    errorText: null,
    retry: vi.fn(),
  }),
}));

// Mutable stub for jsdom video readiness (jsdom reports videoWidth 0 /
// readyState 0, which the App readiness guard correctly treats as not-ready).
const videoStub = { width: 1280, height: 960, readyState: 2 };

function installVideoStubs() {
  Object.defineProperties(HTMLVideoElement.prototype, {
    videoWidth: { configurable: true, get: () => videoStub.width },
    videoHeight: { configurable: true, get: () => videoStub.height },
    readyState: { configurable: true, get: () => videoStub.readyState },
  });
}

test('completes a polaroid session automatically and downloads on Simpan Foto', async () => {
  vi.useFakeTimers();
  installVideoStubs();
  videoStub.width = 1280;
  videoStub.readyState = 2;
  mocks.capturePhoto.mockReturnValue({
    dataUrl: 'data:image/png;base64,shot', width: 1280, height: 960,
  });
  mocks.exportTemplatePng.mockResolvedValue(new Blob(['x']));
  mocks.downloadBlob.mockImplementation(() => {});
  // jsdom cannot decode images; stub the loader path by making Image instant-load.
  vi.stubGlobal('Image', class {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_v: string) { queueMicrotask(() => this.onload?.()); }
  });

  render(<App />);
  // userEvent hangs under vi fake timers in this stack (verified locally);
  // fireEvent is synchronous, and timers advance one second per act so React
  // flushes the countdown effect between ticks (Task 5 test pattern).
  fireEvent.click(screen.getByRole('button', { name: /Polaroid/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
  for (let i = 0; i < 3; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
  }

  expect(screen.getByRole('img', { name: 'Foto 1' })).toBeInTheDocument();
  const save = screen.getByRole('button', { name: 'Simpan Foto' });
  fireEvent.click(save);
  // Flush the async download chain (image load -> export -> downloadBlob).
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {});
  }
  expect(mocks.exportTemplatePng).toHaveBeenCalledTimes(1);
  expect(mocks.exportTemplatePng.mock.calls[0][0].id).toBe('polaroid-paper-cream');
  expect(mocks.downloadBlob).toHaveBeenCalledTimes(1);
  expect(mocks.downloadBlob.mock.calls[0][1]).toMatch(/^snaply-polaroid-paper-cream-\d{4}-\d{2}-\d{2}\.png$/);
  vi.useRealTimers();
});

test('aborts without calling capturePhoto when the video is not ready', async () => {
  vi.useFakeTimers();
  installVideoStubs();
  videoStub.width = 0;
  videoStub.readyState = 0;
  const callsBefore = mocks.capturePhoto.mock.calls.length;

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
  for (let i = 0; i < 3; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
  }

  expect(mocks.capturePhoto.mock.calls.length).toBe(callsBefore);
  expect(screen.queryByRole('img', { name: 'Foto 1' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mulai Foto' })).toBeEnabled();
  expect(screen.getByText(/Kamera tidak siap, sesi dibatalkan/)).toBeInTheDocument();
  videoStub.width = 1280;
  videoStub.readyState = 2;
  vi.useRealTimers();
});

test('aborts cleanly instead of rejecting when capturePhoto throws', async () => {
  vi.useFakeTimers();
  installVideoStubs();
  videoStub.width = 1280;
  videoStub.readyState = 2;
  mocks.capturePhoto.mockImplementationOnce(() => {
    throw new Error('boom');
  });

  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
  for (let i = 0; i < 3; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
  }

  expect(screen.queryByRole('img', { name: 'Foto 1' })).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mulai Foto' })).toBeEnabled();
  vi.useRealTimers();
});

async function flushAsyncTurns() {
  for (let i = 0; i < 10; i += 1) {
    await act(async () => {});
  }
}

async function completePolaroidSession() {
  installVideoStubs();
  videoStub.width = 1280;
  videoStub.readyState = 2;
  mocks.capturePhoto.mockReturnValue({
    dataUrl: 'data:image/png;base64,shot', width: 1280, height: 960,
  });
  mocks.exportTemplatePng.mockResolvedValue(new Blob(['x']));
  mocks.downloadBlob.mockImplementation(() => {});
  vi.stubGlobal('Image', class {
    onload: (() => void) | null = null;
    onerror: (() => void) | null = null;
    set src(_v: string) { queueMicrotask(() => this.onload?.()); }
  });
  render(<App />);
  fireEvent.click(screen.getByRole('button', { name: /Polaroid/ }));
  fireEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
  for (let i = 0; i < 3; i += 1) {
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
  }
  expect(screen.getByRole('button', { name: 'Simpan Foto' })).toBeInTheDocument();
}

test('download failure shows an alert and a successful retry clears it', async () => {
  vi.useFakeTimers();
  const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    await completePolaroidSession();
    const failure = new Error('export boom');
    mocks.exportTemplatePng.mockRejectedValueOnce(failure);
    fireEvent.click(screen.getByRole('button', { name: 'Simpan Foto' }));
    await flushAsyncTurns();
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent(/Gagal menyimpan foto/);
    expect(consoleError).toHaveBeenCalledWith(failure);

    fireEvent.click(screen.getByRole('button', { name: 'Simpan Foto' }));
    await flushAsyncTurns();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(mocks.downloadBlob).toHaveBeenCalledTimes(1);
  } finally {
    consoleError.mockRestore();
    vi.useRealTimers();
  }
});

test('clicking the already-selected template keeps the completed session', async () => {
  vi.useFakeTimers();
  try {
    await completePolaroidSession();
    fireEvent.click(screen.getByRole('button', { name: /Polaroid/ }));
    expect(screen.getByRole('button', { name: 'Simpan Foto' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Foto 1' })).toBeInTheDocument();
  } finally {
    vi.useRealTimers();
  }
});

test('pressing Berhenti does not show the capture-abort message', async () => {
  vi.useFakeTimers();
  try {
    installVideoStubs();
    videoStub.width = 1280;
    videoStub.readyState = 2;
    mocks.capturePhoto.mockReturnValue({
      dataUrl: 'data:image/png;base64,shot', width: 1280, height: 960,
    });
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    fireEvent.click(screen.getByRole('button', { name: 'Berhenti' }));
    await act(async () => {
      await vi.advanceTimersByTimeAsync(10000);
    });
    expect(
      screen.queryByText(/Kamera tidak siap, sesi dibatalkan/),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mulai Foto' })).toBeEnabled();
  } finally {
    vi.useRealTimers();
  }
});

test('template gallery is present and start is available with a live camera mock', async () => {
  render(<App />);
  expect(screen.getByRole('button', { name: /Strip 4 Cherry/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Mulai Foto' })).toBeEnabled();
});
