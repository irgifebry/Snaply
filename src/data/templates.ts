import type { SlotDef, StickerDef, StickerKind, TemplateDefinition } from '../types/template';

const CREAM = '#FFF6E9';
const WHITE = '#FFFFFF';

function stripSlots(count: number, firstY: number, height: number, step: number): SlotDef[] {
  return Array.from({ length: count }, (_, i) => ({
    x: 0.07,
    y: firstY + i * step,
    width: 0.86,
    height,
    radius: 0.06,
  }));
}

const STRIP_STICKER_KINDS: StickerKind[] = ['heart', 'sparkle', 'star', 'flower'];
const STRIP_STICKER_ROTATIONS = [-12, 10, -8, 14];

function stripStickers(slots: SlotDef[], accent: string, canvasAspect: number): StickerDef[] {
  const size = 0.06;
  // Sticker height in canvas-height units: size is relative to canvas
  // width, so convert via the canvas aspect (width / height).
  const stickerHeight = size * canvasAspect;
  return slots.map((slot, i) => ({
    kind: STRIP_STICKER_KINDS[i % STRIP_STICKER_KINDS.length],
    // x/y are the top-left of the bounding box; keep the box fully inside
    // the 0.07 side margins (slots span x 0.07-0.93).
    x: i % 2 === 0 ? 0.005 : 0.935,
    y: slot.y + slot.height / 2 - stickerHeight / 2,
    size,
    rotation: STRIP_STICKER_ROTATIONS[i % STRIP_STICKER_ROTATIONS.length],
    color: i % 2 === 0 ? accent : WHITE,
  }));
}

const strip4Slots = stripSlots(4, 0.035, 0.22, 0.238);
const strip3Slots = stripSlots(3, 0.04, 0.29, 0.31);

export const templates: TemplateDefinition[] = [
  {
    id: 'strip-4-cherry',
    name: 'Strip 4 Cherry',
    photoCount: 4,
    canvas: { width: 640, height: 1920 },
    background: '#FF4E7A',
    accent: '#FFF6E9',
    textColor: '#FFF6E9',
    slots: strip4Slots.map((s) => ({ ...s })),
    stickers: stripStickers(strip4Slots, '#FFF6E9', 640 / 1920),
    footer: { text: 'snaply', style: 'handwritten', color: '#FFF6E9', sizeRatio: 0.055, y: 0.98 },
  },
  {
    id: 'strip-4-lavender',
    name: 'Strip 4 Lavender',
    photoCount: 4,
    canvas: { width: 640, height: 1920 },
    background: '#C4B5FD',
    accent: '#2D1B2E',
    textColor: '#2D1B2E',
    slots: strip4Slots.map((s) => ({ ...s })),
    stickers: stripStickers(strip4Slots, '#2D1B2E', 640 / 1920),
    footer: { text: 'snaply', style: 'handwritten', color: '#2D1B2E', sizeRatio: 0.055, y: 0.98 },
  },
  {
    id: 'strip-3-mint',
    name: 'Strip 3 Mint',
    photoCount: 3,
    canvas: { width: 640, height: 1440 },
    background: '#7EDCC3',
    accent: '#2D1B2E',
    textColor: '#2D1B2E',
    slots: strip3Slots,
    stickers: stripStickers(strip3Slots, '#2D1B2E', 640 / 1440),
    footer: { text: 'snaply', style: 'handwritten', color: '#2D1B2E', sizeRatio: 0.055, y: 0.97 },
  },
  {
    id: 'grid-2x2-booth-pink',
    name: 'Grid 2x2',
    photoCount: 4,
    canvas: { width: 1200, height: 1200 },
    background: '#FFC9D9',
    accent: '#FF4E7A',
    textColor: '#2D1B2E',
    slots: [
      { x: 0.06, y: 0.05, width: 0.4, height: 0.36, radius: 0.05 },
      { x: 0.54, y: 0.05, width: 0.4, height: 0.36, radius: 0.05 },
      { x: 0.06, y: 0.45, width: 0.4, height: 0.36, radius: 0.05 },
      { x: 0.54, y: 0.45, width: 0.4, height: 0.36, radius: 0.05 },
    ],
    stickers: [
      { kind: 'heart', x: 0.02, y: 0.015, size: 0.07, rotation: -12, color: '#FF4E7A' },
      { kind: 'sparkle', x: 0.93, y: 0.015, size: 0.06, rotation: 10, color: '#FF4E7A' },
      { kind: 'dot', x: 0.475, y: 0.025, size: 0.05, rotation: 0, color: WHITE },
      { kind: 'star', x: 0.02, y: 0.88, size: 0.06, rotation: 8, color: CREAM },
      { kind: 'flower', x: 0.93, y: 0.92, size: 0.07, rotation: -10, color: '#FF4E7A' },
    ],
    footer: { text: 'snaply', style: 'handwritten', color: '#2D1B2E', sizeRatio: 0.045, y: 0.89 },
  },
  {
    id: 'duet-butter',
    name: 'Duet',
    photoCount: 2,
    canvas: { width: 900, height: 1350 },
    background: '#FFD166',
    accent: '#2D1B2E',
    textColor: '#2D1B2E',
    slots: [
      { x: 0.08, y: 0.05, width: 0.84, height: 0.36, radius: 0.05 },
      { x: 0.08, y: 0.44, width: 0.84, height: 0.36, radius: 0.05 },
    ],
    stickers: [
      { kind: 'heart', x: 0.02, y: 0.015, size: 0.07, rotation: -12, color: '#2D1B2E' },
      { kind: 'sparkle', x: 0.93, y: 0.02, size: 0.06, rotation: 12, color: CREAM },
      { kind: 'star', x: 0.02, y: 0.405, size: 0.06, rotation: -8, color: '#2D1B2E' },
      { kind: 'dot', x: 0.03, y: 0.86, size: 0.055, rotation: 0, color: CREAM },
      { kind: 'flower', x: 0.93, y: 0.9, size: 0.07, rotation: 10, color: '#2D1B2E' },
    ],
    footer: { text: 'snaply', style: 'handwritten', color: '#2D1B2E', sizeRatio: 0.045, y: 0.88 },
  },
  {
    id: 'polaroid-paper-cream',
    name: 'Polaroid',
    photoCount: 1,
    canvas: { width: 1000, height: 1200 },
    background: '#FFF6E9',
    accent: '#FF4E7A',
    textColor: '#2D1B2E',
    slots: [{ x: 0.09, y: 0.07, width: 0.82, height: 0.6, radius: 0.02 }],
    stickers: [
      { kind: 'heart', x: 0.02, y: 0.015, size: 0.07, rotation: -12, color: '#FF4E7A' },
      { kind: 'sparkle', x: 0.93, y: 0.015, size: 0.06, rotation: 12, color: '#FF4E7A' },
      { kind: 'star', x: 0.02, y: 0.7, size: 0.06, rotation: -8, color: '#FF4E7A' },
      { kind: 'flower', x: 0.93, y: 0.7, size: 0.06, rotation: 10, color: '#FF4E7A' },
      { kind: 'dot', x: 0.475, y: 0.94, size: 0.05, rotation: 0, color: '#FF4E7A' },
    ],
    footer: { text: 'hari yang lucu', style: 'handwritten', color: '#2D1B2E', sizeRatio: 0.07, y: 0.82 },
  },
];
