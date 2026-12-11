import { useEffect, useRef, type CSSProperties } from 'react';
import type { TemplateDefinition } from '../types/template';
import { TemplatePreview } from './TemplatePreview';

export interface ResultPanelProps {
  template: TemplateDefinition;
  photos: (string | null)[];
  onDownload?: () => void;
  onRetake?: () => void;
  downloading: boolean;
  downloadError?: string | null;
  captureMessage?: string | null;
}

export function ResultPanel({
  template,
  photos,
  onDownload,
  onRetake,
  downloading,
  downloadError,
  captureMessage,
}: ResultPanelProps) {
  // Keyboard focus: "Berhenti" unmounts at done, which would drop focus to
  // <body>. Move it to "Simpan Foto" when the done actions first appear.
  const saveButtonRef = useRef<HTMLButtonElement | null>(null);
  const hadActionsRef = useRef(Boolean(onDownload || onRetake));
  useEffect(() => {
    const hasActions = Boolean(onDownload || onRetake);
    if (!hadActionsRef.current && hasActions) {
      saveButtonRef.current?.focus();
    }
    hadActionsRef.current = hasActions;
  }, [onDownload, onRetake]);

  return (
    <div
      className="panel result-panel"
      style={
        {
          '--canvas-aspect': `${template.canvas.width} / ${template.canvas.height}`,
        } as CSSProperties
      }
    >
      <TemplatePreview template={template} photos={photos} />
      {downloadError ? (
        <p role="alert" className="result-message">
          {downloadError}
        </p>
      ) : null}
      {captureMessage ? (
        <p role="status" className="result-message">
          {captureMessage}
        </p>
      ) : null}
      {(onDownload || onRetake) && (
        <div className="result-actions">
          {onDownload && (
            <button
              type="button"
              ref={saveButtonRef}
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
