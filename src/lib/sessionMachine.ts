export type SessionState =
  | { phase: 'ready' }
  | { phase: 'countdown'; slotIndex: number; secondsLeft: number }
  | { phase: 'capturing'; slotIndex: number }
  | { phase: 'done' };

export type SessionEvent =
  | { type: 'START'; photoCount: number }
  | { type: 'TICK' }
  | { type: 'CAPTURED'; photoCount: number }
  | { type: 'STOP' }
  | { type: 'RESET' };

export const initialSessionState: SessionState = { phase: 'ready' };

export function sessionReducer(state: SessionState, event: SessionEvent): SessionState {
  switch (event.type) {
    case 'START':
      if (event.photoCount < 1) {
        return { phase: 'ready' };
      }
      return { phase: 'countdown', slotIndex: 0, secondsLeft: 3 };
    case 'TICK':
      if (state.phase !== 'countdown') {
        return state;
      }
      if (state.secondsLeft <= 1) {
        return { phase: 'capturing', slotIndex: state.slotIndex };
      }
      return { ...state, secondsLeft: state.secondsLeft - 1 };
    case 'CAPTURED':
      if (state.phase !== 'capturing') {
        return state;
      }
      if (state.slotIndex + 1 >= event.photoCount) {
        return { phase: 'done' };
      }
      return { phase: 'countdown', slotIndex: state.slotIndex + 1, secondsLeft: 3 };
    case 'STOP':
    case 'RESET':
      return { phase: 'ready' };
  }
}
