import { renderTemplate, exportFilename, downloadBlob } from './renderTemplate';
import { templates } from '../data/templates';
import { STICKER_PATHS } from './stickers';

// jsdom has no Path2D; the fake ctx accepts anything, so stub it out.
vi.stubGlobal('Path2D', class { constructor(_path?: string) {} });

function fakeCtx(withRoundRect = true) {
  const calls: string[] = [];
  const ctx = {
    fillStyle: '', font: '', textAlign: '', textBaseline: '',
    fillRect: (...a: unknown[]) => calls.push(`fillRect:${a.join(',')}`),
    fill: () => calls.push('fill'),
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    translate: (...a: unknown[]) => calls.push(`translate:${a.join(',')}`),
    rotate: (...a: unknown[]) => calls.push(`rotate:${a.join(',')}`),
    scale: (...a: unknown[]) => calls.push(`scale:${a.join(',')}`),
    beginPath: () => calls.push('beginPath'),
    roundRect: (...a: unknown[]) => calls.push(`roundRect:${a.join(',')}`),
    rect: (...a: unknown[]) => calls.push(`rect:${a.join(',')}`),
    clip: (...a: unknown[]) => calls.push(`clip:${a.join(',')}`),
    drawImage: (...a: unknown[]) => calls.push(`drawImage:${a.join(',')}`),
    fillText: (...a: unknown[]) => calls.push(`fillText:${a.join(',')}`),
  };
  if (!withRoundRect) {
    delete (ctx as unknown as Record<string, unknown>).roundRect;
  }
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
}

function findCall(calls: string[], prefix: string): string {
  const call = calls.find((c) => c.startsWith(`${prefix}:`));
  if (!call) throw new Error(`expected a recorded ${prefix} call`);
  return call;
}

function numericArgs(call: string, skipFirst = 0): number[] {
  return call
    .slice(call.indexOf(':') + 1)
    .split(',')
    .slice(skipFirst)
    .map(Number);
}

function expectCloseToAll(actual: number[], expected: number[]) {
  expect(actual).toHaveLength(expected.length);
  actual.forEach((value, i) => {
    expect(value).toBeCloseTo(expected[i], 6);
  });
}

test('renders background, one cropped photo, and footer for the polaroid template', () => {
  const polaroid = templates.find((t) => t.id === 'polaroid-paper-cream')!;
  const { ctx, calls } = fakeCtx();
  const photo = { source: {} as CanvasImageSource, width: 1280, height: 960 };
  renderTemplate(ctx, polaroid, [photo], polaroid.canvas.width, polaroid.canvas.height);
  expect(calls.some((c) => c.startsWith('fillRect:0,0,1000,1200'))).toBe(true);
  // 1280x960 cover-cropped into the 820x720 slot -> sw 1093.33..., sx 93.33...
  expect(calls.some((c) => c.startsWith('drawImage:'))).toBe(true);
  expect(calls.some((c) => c.startsWith('fillText:hari yang lucu'))).toBe(true);

  // Lock the exact crop + destination, derived from the seed slot definition
  // (relative slot rect x canvas size), not from hardcoded pixel numbers.
  const W = polaroid.canvas.width;
  const H = polaroid.canvas.height;
  const slot = polaroid.slots[0];
  const slotX = slot.x * W;
  const slotY = slot.y * H;
  const slotW = slot.width * W;
  const slotH = slot.height * H;
  // Source (1280x960) is wider than the slot aspect, so cover-crop limits
  // width: sh = source height, sw = sh * (slotW/slotH), sx centered, sy = 0.
  const expectedSw = photo.height * (slotW / slotH);
  const expectedSx = (photo.width - expectedSw) / 2;
  const drawArgs = numericArgs(findCall(calls, 'drawImage'), 1);
  expectCloseToAll(drawArgs, [expectedSx, 0, expectedSw, photo.height, slotX, slotY, slotW, slotH]);

  // Rounded-corner clip: radius is relative to the slot's pixel width.
  const roundRectArgs = numericArgs(findCall(calls, 'roundRect'));
  expectCloseToAll(roundRectArgs, [slotX, slotY, slotW, slotH, slot.radius * slotW]);
  expect(roundRectArgs[4]).toBeCloseTo(16.4, 6);
  expect(calls.some((c) => c.startsWith('clip'))).toBe(true);

  // Sticker transform for the first sticker: translate to the bounding-box
  // center (top-left anchor + half size), rotate around that center,
  // translate back by half size, then scale the 0-100 path box to pixels.
  const sticker = polaroid.stickers[0];
  const sizePx = sticker.size * W;
  const centerX = sticker.x * W + sizePx / 2;
  const centerY = sticker.y * H + sizePx / 2;
  const transformCalls = calls.filter((c) => /^(translate|rotate|scale):/.test(c));
  expect(transformCalls).toHaveLength(polaroid.stickers.length * 4);
  expectCloseToAll(numericArgs(transformCalls[0]), [centerX, centerY]);
  expect(transformCalls[1].startsWith('rotate:')).toBe(true);
  expectCloseToAll(numericArgs(transformCalls[1]), [(sticker.rotation * Math.PI) / 180]);
  expectCloseToAll(numericArgs(transformCalls[2]), [-sizePx / 2, -sizePx / 2]);
  expectCloseToAll(numericArgs(transformCalls[3]), [sizePx / 100, sizePx / 100]);

  // Footer: exact font string, centered alignment, middle baseline (footer.y
  // is the vertical center of the text line), drawn at (W/2, footer.y * H).
  expect(ctx.font).toBe('700 70px Caveat, cursive');
  expect(ctx.textAlign).toBe('center');
  expect(ctx.textBaseline).toBe('middle');
  const fillTextArgs = numericArgs(findCall(calls, 'fillText'));
  expectCloseToAll(fillTextArgs.slice(-2), [W / 2, polaroid.footer.y * H]);
});

test('skips null photos', () => {
  const polaroid = templates.find((t) => t.id === 'polaroid-paper-cream')!;
  const { ctx, calls } = fakeCtx();
  renderTemplate(ctx, polaroid, [null], polaroid.canvas.width, polaroid.canvas.height);
  expect(calls.some((c) => c.startsWith('drawImage:'))).toBe(false);
  expect(calls.some((c) => c.startsWith('fillRect:0,0,1000,1200'))).toBe(true);
});

test('falls back to rect clipping when roundRect is unavailable', () => {
  const polaroid = templates.find((t) => t.id === 'polaroid-paper-cream')!;
  const { ctx, calls } = fakeCtx(false);
  const photo = { source: {} as CanvasImageSource, width: 1280, height: 960 };
  renderTemplate(ctx, polaroid, [photo], polaroid.canvas.width, polaroid.canvas.height);
  expect(calls.some((c) => c.startsWith('roundRect:'))).toBe(false);
  const slot = polaroid.slots[0];
  const slotX = slot.x * polaroid.canvas.width;
  const slotY = slot.y * polaroid.canvas.height;
  const slotW = slot.width * polaroid.canvas.width;
  const slotH = slot.height * polaroid.canvas.height;
  expectCloseToAll(numericArgs(findCall(calls, 'rect')), [slotX, slotY, slotW, slotH]);
  expect(calls.some((c) => c.startsWith('drawImage:'))).toBe(true);
});

test('every sticker kind has a path', () => {
  for (const kind of ['heart', 'star', 'sparkle', 'flower', 'dot'] as const) {
    expect(STICKER_PATHS[kind].startsWith('M')).toBe(true);
    expect(STICKER_PATHS[kind].endsWith('Z')).toBe(true);
    // Single path: exactly one moveto.
    expect(STICKER_PATHS[kind].match(/M/g)).toHaveLength(1);
  }
});

test('downloadBlob defers revoking the object URL until 1000ms after click', () => {
  vi.useFakeTimers();
  const createObjectURL = vi.fn(() => 'blob:snaply-test');
  const revokeObjectURL = vi.fn();
  const originalCreate = URL.createObjectURL;
  const originalRevoke = URL.revokeObjectURL;
  URL.createObjectURL = createObjectURL;
  URL.revokeObjectURL = revokeObjectURL;
  const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
  try {
    downloadBlob(new Blob(['x']), 'snaply.png');
    expect(createObjectURL).toHaveBeenCalledTimes(1);
    expect(clickSpy).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(999);
    expect(revokeObjectURL).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(revokeObjectURL).toHaveBeenCalledTimes(1);
    expect(revokeObjectURL).toHaveBeenCalledWith('blob:snaply-test');
  } finally {
    clickSpy.mockRestore();
    URL.createObjectURL = originalCreate;
    URL.revokeObjectURL = originalRevoke;
    vi.useRealTimers();
  }
});

test('export filename uses the template id and local date', () => {
  expect(exportFilename('strip-4-cherry', new Date(2026, 11, 11))).toBe('snaply-strip-4-cherry-2026-12-11.png');
});
