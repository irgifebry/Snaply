export type StickerKind = 'heart' | 'star' | 'sparkle' | 'flower' | 'dot';

export interface SlotDef {
  x: number;
  y: number;
  width: number;
  height: number;
  radius: number;
}

// Anchor: `x`/`y` are the top-left corner of the sticker's bounding box
// (x relative to canvas width, y relative to canvas height); `size` is
// relative to canvas width; rotation is around the bounding-box center.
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
  // `footer.y` is the vertical CENTER of the footer text line
  // (relative to canvas height), unlike stickers whose y is a top edge.
  footer: {
    text: string;
    style: 'handwritten' | 'display';
    color: string;
    sizeRatio: number;
    y: number;
  };
}
