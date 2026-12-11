import type { TemplateDefinition } from '../types/template';
import { TemplatePreview } from './TemplatePreview';

export interface ResultPanelProps {
  template: TemplateDefinition;
  photos: (string | null)[];
  onDownload?: () => void;
  onRetake?: () => void;
  downloading: boolean;
}

export function ResultPanel({
  template,
  photos,
  onDownload,
  onRetake,
  downloading,
}: ResultPanelProps) {
  return (
    <div className="panel result-panel">
      <TemplatePreview template={template} photos={photos} />
      {(onDownload || onRetake) && (
        <div className="result-actions">
          {onDownload && (
            <button
              type="button"
              className="booth-button booth-button-primary"
              disabled={downloading}
              onClick={onDownload}
            >
              Simpan Foto
            </button>
          )}
          {onRetake && (
            <button type="button" className="booth-button" onClick={onRetake}>
              Ambil Ulang
            </button>
          )}
        </div>
      )}
    </div>
  );
}
