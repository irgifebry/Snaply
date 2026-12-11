import type { TemplateDefinition } from '../types/template';
import { TemplatePreview } from './TemplatePreview';

export interface TemplateGalleryProps {
  templates: TemplateDefinition[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function TemplateGallery({ templates, selectedId, onSelect }: TemplateGalleryProps) {
  return (
    <div className="template-gallery">
      {templates.map((template) => (
        <button
          key={template.id}
          type="button"
          className="template-gallery-item"
          aria-pressed={template.id === selectedId}
          onClick={() => onSelect(template.id)}
        >
          <span className="template-gallery-thumb" aria-hidden="true">
            <TemplatePreview
              template={template}
              photos={Array<string | null>(template.photoCount).fill(null)}
            />
          </span>
          <span className="template-gallery-name">{template.name}</span>
        </button>
      ))}
    </div>
  );
}
