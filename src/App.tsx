import { useState } from 'react';
import { templates } from './data/templates';
import { useCamera } from './hooks/useCamera';
import { useCaptureSession } from './hooks/useCaptureSession';
import { capturePhoto } from './lib/camera';
import {
  downloadBlob,
  exportFilename,
  exportTemplatePng,
  type RenderPhoto,
} from './lib/renderTemplate';
import { TemplateGallery } from './components/TemplateGallery';
import { CameraStage } from './components/CameraStage';
import { ResultPanel } from './components/ResultPanel';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to load captured photo'));
    img.src = src;
  });
}

function App() {
  const [selectedTemplateId, setSelectedTemplateId] = useState(templates[0].id);
  const selected =
    templates.find((template) => template.id === selectedTemplateId) ?? templates[0];

  const { videoRef, status, errorText, retry } = useCamera();

  const [downloadError, setDownloadError] = useState<string | null>(null);
  const [captureMessage, setCaptureMessage] = useState<string | null>(null);

  const session = useCaptureSession({
    photoCount: selected.photoCount,
    onAbort: () => {
      setCaptureMessage('Kamera tidak siap, sesi dibatalkan. Coba lagi ya.');
    },
    onCapture: async () => {
      try {
        const video = videoRef.current;
        if (!video || video.videoWidth === 0 || video.readyState < 2) {
          return null;
        }
        const shot = capturePhoto(video);
        if (!shot) {
          return null;
        }
        return { ...shot };
      } catch {
        return null;
      }
    },
  });

  const [downloading, setDownloading] = useState(false);

  const handleSelectTemplate = (id: string) => {
    if (id === selectedTemplateId) {
      return;
    }
    setSelectedTemplateId(id);
    setDownloadError(null);
    setCaptureMessage(null);
    session.reset();
  };

  const handleStart = () => {
    setCaptureMessage(null);
    session.start();
  };

  const handleDownload = async () => {
    setDownloading(true);
    setDownloadError(null);
    try {
      const renderPhotos: RenderPhoto[] = [];
      for (const photo of session.photos) {
        const img = await loadImage(photo.dataUrl);
        renderPhotos.push({ source: img, width: photo.width, height: photo.height });
      }
      const blob = await exportTemplatePng(selected, renderPhotos);
      downloadBlob(blob, exportFilename(selected.id));
      setDownloadError(null);
    } catch (error) {
      console.error(error);
      setDownloadError('Gagal menyimpan foto. Coba lagi ya.');
    } finally {
      setDownloading(false);
    }
  };

  const handleRetake = () => {
    setDownloadError(null);
    setCaptureMessage(null);
    session.reset();
  };

  const previewPhotos: (string | null)[] = Array.from(
    { length: selected.photoCount },
    (_, i) => session.photos[i]?.dataUrl ?? null,
  );

  const isDone = session.state.phase === 'done';

  return (
    <main className="booth">
      <header className="booth-header">
        <h1>Snaply</h1>
        <p>Photobooth laptop buat foto bareng teman.</p>
      </header>
      <div className="booth-grid">
        <TemplateGallery
          templates={templates}
          selectedId={selected.id}
          onSelect={handleSelectTemplate}
        />
        <CameraStage
          videoRef={videoRef}
          cameraStatus={status}
          errorText={errorText}
          template={selected}
          session={session.state}
          flashKey={session.flashKey}
          onStart={handleStart}
          onStop={session.stop}
          onRetry={retry}
        />
        <ResultPanel
          template={selected}
          photos={previewPhotos}
          downloading={downloading}
          downloadError={downloadError}
          captureMessage={captureMessage}
          onDownload={isDone ? handleDownload : undefined}
          onRetake={isDone ? handleRetake : undefined}
        />
      </div>
      <p className="booth-note">
        Foto tidak dikirim ke mana-mana — semua diproses di laptopmu.
      </p>
    </main>
  );
}

export default App;
