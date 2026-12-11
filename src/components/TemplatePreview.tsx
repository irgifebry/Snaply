import type { CSSProperties } from 'react';
import type { TemplateDefinition } from '../types/template';
import { STICKER_PATHS } from '../lib/stickers';

export interface TemplatePreviewProps {
  template: TemplateDefinition;
  photos: (string | null)[];
}

export function TemplatePreview({ template, photos }: TemplatePreviewProps) {
  const { footer } = template;

  const footerStyle: CSSProperties = {
    position: 'absolute',
    left: '50%',
    top: `${footer.y * 100}%`,
    transform: 'translate(-50%, -50%)',
    color: footer.color,
    fontSize: `${footer.sizeRatio * 100}cqw`,
    fontFamily:
      footer.style === 'handwritten'
        ? "'Caveat', cursive"
        : "'Baloo 2', Nunito, system-ui, sans-serif",
    fontWeight: footer.style === 'handwritten' ? 700 : 800,
    lineHeight: 1,
    whiteSpace: 'nowrap',
    pointerEvents: 'none',
  };

  return (
    <div
      className="template-preview"
      style={{
        aspectRatio: `${template.canvas.width} / ${template.canvas.height}`,
        background: template.background,
      }}
    >
      {template.slots.map((slot, i) => {
        const photo = photos[i] ?? null;
        return (
          <div
            key={i}
            className="template-slot"
            style={{
              left: `${slot.x * 100}%`,
              top: `${slot.y * 100}%`,
              width: `${slot.width * 100}%`,
              height: `${slot.height * 100}%`,
              // radius is relative to slot width; cqw is relative to the
              // preview (canvas) width, so scale by slot.width.
              borderRadius: `calc(${slot.radius * slot.width * 100}cqw)`,
            }}
          >
            {photo ? (
              <img src={photo} alt={`Foto ${i + 1}`} />
            ) : (
              <div
                className="template-slot-placeholder"
                role="img"
                aria-label={`Slot kosong ${i + 1}`}
              />
            )}
          </div>
        );
      })}

      {template.stickers.map((sticker, i) => (
        <svg
          key={i}
          className="template-sticker"
          aria-hidden="true"
          focusable="false"
          viewBox="0 0 100 100"
          style={{
            left: `${sticker.x * 100}%`,
            top: `${sticker.y * 100}%`,
            width: `${sticker.size * 100}%`,
            aspectRatio: '1',
            transform: `rotate(${sticker.rotation}deg)`,
          }}
        >
          <path d={STICKER_PATHS[sticker.kind]} fill={sticker.color} />
        </svg>
      ))}

      <div className="template-footer" style={footerStyle}>
        {footer.text}
      </div>
    </div>
  );
}
