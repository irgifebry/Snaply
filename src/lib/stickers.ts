import type { StickerKind } from '../types/template';

export const STICKER_PATHS: Record<StickerKind, string> = {
  heart:
    'M50 88 C20 62 8 44 8 28 C8 12 20 4 32 4 C42 4 48 10 50 18 C52 10 58 4 68 4 C80 4 92 12 92 28 C92 44 80 62 50 88 Z',
  star: 'M50 5 L61 38 L96 38 L68 58 L78 92 L50 72 L22 92 L32 58 L4 38 L39 38 Z',
  sparkle:
    'M50 2 C55 35 65 45 98 50 C65 55 55 65 50 98 C45 65 35 55 2 50 C35 45 45 35 50 2 Z',
  flower:
    'M50 8 A24 24 0 0 1 84 30 A24 24 0 0 1 84 70 A24 24 0 0 1 50 92 A24 24 0 0 1 16 70 A24 24 0 0 1 16 30 A24 24 0 0 1 50 8 Z',
  dot: 'M50 10 a40 40 0 1 0 0.1 0 Z',
};
