import type { TemplateDefinition } from '../types/template';
import { coverCrop } from './geometry';
import { STICKER_PATHS } from './stickers';

export interface RenderPhoto {
  source: CanvasImageSource;
  width: number;
  height: number;
}

export function renderTemplate(
  ctx: CanvasRenderingContext2D,
  template: TemplateDefinition,
  photos: (RenderPhoto | null)[],
  canvasWidth: number,
  canvasHeight: number,
): void {
  ctx.fillStyle = template.background;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  template.slots.forEach((slot, i) => {
    const photo = photos[i];
    if (!photo) return;
    const slotX = slot.x * canvasWidth;
    const slotY = slot.y * canvasHeight;
    const slotW = slot.width * canvasWidth;
    const slotH = slot.height * canvasHeight;
    const radiusPx = slot.radius * slotW;
    const crop = coverCrop(photo.width, photo.height, slotW, slotH);

    ctx.save();
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(slotX, slotY, slotW, slotH, radiusPx);
    } else {
      ctx.rect(slotX, slotY, slotW, slotH);
    }
    ctx.clip();
    ctx.drawImage(photo.source, crop.sx, crop.sy, crop.sw, crop.sh, slotX, slotY, slotW, slotH);
    ctx.restore();
  });

  for (const sticker of template.stickers) {
    const sizePx = sticker.size * canvasWidth;
    const centerX = sticker.x * canvasWidth + sizePx / 2;
    const centerY = sticker.y * canvasHeight + sizePx / 2;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((sticker.rotation * Math.PI) / 180);
    ctx.translate(-sizePx / 2, -sizePx / 2);
    ctx.scale(sizePx / 100, sizePx / 100);
    ctx.fillStyle = sticker.color;
    ctx.fill(new Path2D(STICKER_PATHS[sticker.kind]));
    ctx.restore();
  }

  const { footer } = template;
  const family = footer.style === 'handwritten' ? 'Caveat' : '"Baloo 2"';
  ctx.fillStyle = footer.color;
  ctx.font = `${footer.style === 'handwritten' ? '700' : '800'} ${footer.sizeRatio * canvasWidth}px ${family}, cursive`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(footer.text, canvasWidth / 2, footer.y * canvasHeight);
}

export function exportFilename(templateId: string, date: Date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `snaply-${templateId}-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}.png`;
}

export async function exportTemplatePng(
  template: TemplateDefinition,
  photos: (RenderPhoto | null)[],
): Promise<Blob> {
  try {
    await document.fonts?.ready;
  } catch {
    // Fonts API unavailable (e.g. jsdom) — render with fallback fonts.
  }
  const canvas = document.createElement('canvas');
  canvas.width = template.canvas.width;
  canvas.height = template.canvas.height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to get 2D canvas context');
  }
  renderTemplate(ctx, template, photos, template.canvas.width, template.canvas.height);
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) {
        resolve(blob);
      } else {
        reject(new Error('Failed to export PNG'));
      }
    }, 'image/png');
  });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  // Defer revocation so the browser can start the download first.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
