import { coverCrop } from './geometry';

test('crops a 4:3 frame to a portrait slot without distortion', () => {
  expect(coverCrop(1280, 960, 500, 1000)).toEqual({ sx: 400, sy: 0, sw: 480, sh: 960 });
});

test('crops a portrait frame to a landscape slot', () => {
  expect(coverCrop(960, 1280, 1000, 500)).toEqual({ sx: 0, sy: 400, sw: 960, sh: 480 });
});

test('keeps the full frame when aspects already match', () => {
  expect(coverCrop(800, 800, 400, 400)).toEqual({ sx: 0, sy: 0, sw: 800, sh: 800 });
});
