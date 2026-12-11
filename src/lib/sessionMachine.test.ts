import { initialSessionState, sessionReducer } from './sessionMachine';

test('START begins countdown at slot 0 with 3 seconds', () => {
  expect(sessionReducer(initialSessionState, { type: 'START', photoCount: 4 }))
    .toEqual({ phase: 'countdown', slotIndex: 0, secondsLeft: 3 });
});

test('three TICKs move countdown into capturing', () => {
  let s = sessionReducer(initialSessionState, { type: 'START', photoCount: 4 });
  s = sessionReducer(s, { type: 'TICK' });
  s = sessionReducer(s, { type: 'TICK' });
  expect(s).toEqual({ phase: 'countdown', slotIndex: 0, secondsLeft: 1 });
  s = sessionReducer(s, { type: 'TICK' });
  expect(s).toEqual({ phase: 'capturing', slotIndex: 0 });
});

test('CAPTURED advances slots and finishes at done', () => {
  let s = sessionReducer(initialSessionState, { type: 'START', photoCount: 2 });
  s = { phase: 'capturing', slotIndex: 0 };
  s = sessionReducer(s, { type: 'CAPTURED', photoCount: 2 });
  expect(s).toEqual({ phase: 'countdown', slotIndex: 1, secondsLeft: 3 });
  s = { phase: 'capturing', slotIndex: 1 };
  s = sessionReducer(s, { type: 'CAPTURED', photoCount: 2 });
  expect(s).toEqual({ phase: 'done' });
});

test('STOP and RESET return to ready; START with no slots stays ready', () => {
  const running = { phase: 'countdown', slotIndex: 2, secondsLeft: 2 } as const;
  expect(sessionReducer(running, { type: 'STOP' })).toEqual({ phase: 'ready' });
  expect(sessionReducer(running, { type: 'RESET' })).toEqual({ phase: 'ready' });
  expect(sessionReducer(initialSessionState, { type: 'START', photoCount: 0 })).toEqual({ phase: 'ready' });
});
