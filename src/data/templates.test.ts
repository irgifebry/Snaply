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

test('definitions are plain JSON data (ready to become database rows)', () => {
  for (const t of templates) {
    expect(JSON.parse(JSON.stringify(t))).toEqual(t);
  }
});
