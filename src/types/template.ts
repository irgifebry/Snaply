export type StickerKind = 'heart' | 'star' | 'sparkle' | 'flower' | 'dot';

export interface SlotDef {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

export interface StickerDef {
  kind: StickerKind;
  x: number;
  y: number;
  size: number;
  rotation: number;
  color: string;
}

export interface TemplateDefinition {
  id: string;
  name: string;
  photoCount: number;
  canvas: { width: number; height: number };
  background: string;
  accent: string;
  textColor: string;
  slots: SlotDef[];
  stickers: StickerDef[];
  footer: {
    text: string;
    style: 'handwritten' | 'display';
    color: string;
    sizeRatio: number;
    y: number;
  };
}
