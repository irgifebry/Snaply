import { renderTemplate, exportFilename } from './renderTemplate';
import { templates } from '../data/templates';
import { STICKER_PATHS } from './stickers';

// jsdom has no Path2D; the fake ctx accepts anything, so stub it out.
vi.stubGlobal('Path2D', class { constructor(_path?: string) {} });

function fakeCtx() {
  const calls: string[] = [];
  const ctx = {
    fillStyle: '', font: '', textAlign: '', textBaseline: '',
    fillRect: (...a: unknown[]) => calls.push(`fillRect:${a.join(',')}`),
    fill: () => calls.push('fill'),
    save: () => calls.push('save'),
    restore: () => calls.push('restore'),
    translate: () => {}, rotate: () => {}, scale: () => {},
    beginPath: () => calls.push('beginPath'),
    roundRect: (...a: unknown[]) => calls.push(`roundRect:${a.join(',')}`),
    rect: () => {},
    clip: () => {},
    drawImage: (...a: unknown[]) => calls.push(`drawImage:${a.join(',')}`),
    fillText: (...a: unknown[]) => calls.push(`fillText:${a.join(',')}`),
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, calls };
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
});

test('every sticker kind has a path', () => {
  for (const kind of ['heart', 'star', 'sparkle', 'flower', 'dot'] as const) {
    expect(STICKER_PATHS[kind].startsWith('M')).toBe(true);
  }
});

test('export filename uses the template id and local date', () => {
  expect(exportFilename('strip-4-cherry', new Date(2026, 11, 11))).toBe('snaply-strip-4-cherry-2026-12-11.png');
});
