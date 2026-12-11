import { act, renderHook } from '@testing-library/react';
import { useCaptureSession } from './useCaptureSession';

const photo = (n: number) => ({ dataUrl: `data:image/png;base64,${n}`, width: 1280, height: 960 });

// Each 1000 ms step runs in its own act so React flushes the countdown
// effect that schedules the next tick before time advances again.
const advanceSeconds = async (seconds: number) => {
  for (let i = 0; i < seconds; i += 1) {
    await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  }
};

test('one start auto-captures every slot with countdowns', async () => {
  vi.useFakeTimers();
  const onCapture = vi.fn(async () => photo(onCapture.mock.calls.length));
  const { result } = renderHook(() => useCaptureSession({ photoCount: 2, onCapture }));
  await act(async () => { result.current.start(); });
  expect(result.current.state).toEqual({ phase: 'countdown', slotIndex: 0, secondsLeft: 3 });
  await advanceSeconds(3);
  await advanceSeconds(3);
  expect(onCapture).toHaveBeenCalledTimes(2);
  expect(result.current.photos).toHaveLength(2);
  expect(result.current.state).toEqual({ phase: 'done' });
  vi.useRealTimers();
});

test('stop during countdown clears the session and no capture fires later', async () => {
  vi.useFakeTimers();
  const onCapture = vi.fn(async () => photo(1));
  const { result } = renderHook(() => useCaptureSession({ photoCount: 4, onCapture }));
  await act(async () => { result.current.start(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(1000); });
  act(() => { result.current.stop(); });
  await act(async () => { await vi.advanceTimersByTimeAsync(10000); });
  expect(onCapture).not.toHaveBeenCalled();
  expect(result.current.photos).toEqual([]);
  expect(result.current.state).toEqual({ phase: 'ready' });
  vi.useRealTimers();
});

test('changing photoCount resets photos and state', async () => {
  vi.useFakeTimers();
  const onCapture = vi.fn(async () => photo(1));
  const { result, rerender } = renderHook(
    ({ count }: { count: number }) => useCaptureSession({ photoCount: count, onCapture }),
    { initialProps: { count: 4 } },
  );
  await act(async () => { result.current.start(); });
  await advanceSeconds(3);
  expect(result.current.photos).toHaveLength(1);
  rerender({ count: 1 });
  expect(result.current.photos).toEqual([]);
  expect(result.current.state).toEqual({ phase: 'ready' });
  vi.useRealTimers();
});
