import { templates } from './templates';

test('ships exactly the six phase 1 templates', () => {
  expect(templates.map((t) => t.id)).toEqual([
    'strip-4-cherry', 'strip-4-lavender', 'strip-3-mint',
    'grid-2x2-booth-pink', 'duet-butter', 'polaroid-paper-cream',
  ]);
});

test('every template: photoCount matches slots and slots stay inside the canvas', () => {
  for (const t of templates) {
    expect(t.photoCount).toBe(t.slots.length);
    for (const s of t.slots) {
      expect(s.x).toBeGreaterThanOrEqual(0);
      expect(s.y).toBeGreaterThanOrEqual(0);
      expect(s.x + s.width).toBeLessThanOrEqual(1.001);
      expect(s.y + s.height).toBeLessThanOrEqual(1.001);
    }
  }
});

test('every sticker box stays inside the canvas', () => {
  for (const t of templates) {
    const aspect = t.canvas.width / t.canvas.height;
    for (const sticker of t.stickers) {
      expect(sticker.x).toBeGreaterThanOrEqual(0);
      expect(sticker.y).toBeGreaterThanOrEqual(0);
      expect(sticker.x + sticker.size).toBeLessThanOrEqual(1.001);
      expect(sticker.y + sticker.size * aspect).toBeLessThanOrEqual(1.001);
    }
  }
});

test('strip stickers never overlap a photo slot', () => {
  const strips = templates.filter((t) => t.id.startsWith('strip-'));
  expect(strips).toHaveLength(3);
  for (const t of strips) {
    const aspect = t.canvas.width / t.canvas.height;
    for (const sticker of t.stickers) {
      const stickerHeight = sticker.size * aspect;
      for (const slot of t.slots) {
        const overlaps =
          sticker.x < slot.x + slot.width &&
          sticker.x + sticker.size > slot.x &&
          sticker.y < slot.y + slot.height &&
          sticker.y + stickerHeight > slot.y;
        expect(overlaps).toBe(false);
      }
    }
  }
});

test('definitions are plain JSON data (ready to become database rows)', () => {
  for (const t of templates) {
    expect(JSON.parse(JSON.stringify(t))).toEqual(t);
  }
});
