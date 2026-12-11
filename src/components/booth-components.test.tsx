import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { RefObject } from 'react';
import { TemplateGallery } from './TemplateGallery';
import { TemplatePreview } from './TemplatePreview';
import { CameraStage } from './CameraStage';
import { ResultPanel } from './ResultPanel';
import { templates } from '../data/templates';

const strip3 = templates.find((t) => t.id === 'strip-3-mint')!;

test('gallery lists all templates and reports selection', async () => {
  const onSelect = vi.fn();
  render(<TemplateGallery templates={templates} selectedId="strip-4-cherry" onSelect={onSelect} />);
  expect(screen.getByRole('button', { name: /Strip 3 Mint/ })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /Strip 4 Cherry/ })).toHaveAttribute('aria-pressed', 'true');
  await userEvent.click(screen.getByRole('button', { name: /Polaroid/ }));
  expect(onSelect).toHaveBeenCalledWith('polaroid-paper-cream');
});

test('preview shows filled photos and empty placeholders per slot', () => {
  render(<TemplatePreview template={strip3} photos={['data:image/png;base64,x', null, null]} />);
  expect(screen.getByRole('img', { name: 'Foto 1' })).toBeInTheDocument();
  expect(screen.getByLabelText('Slot kosong 2')).toBeInTheDocument();
  expect(screen.getByLabelText('Slot kosong 3')).toBeInTheDocument();
});

test('stage starts only from ready+live, stops during countdown, retries on error', async () => {
  const onStart = vi.fn(), onStop = vi.fn(), onRetry = vi.fn();
  const ref = { current: null } as RefObject<HTMLVideoElement | null>;
  const { rerender } = render(
    <CameraStage videoRef={ref} cameraStatus="live" errorText={null} template={strip3}
      session={{ phase: 'ready' }} flashKey={0} onStart={onStart} onStop={onStop} onRetry={onRetry} />,
  );
  await userEvent.click(screen.getByRole('button', { name: 'Mulai Foto' }));
  expect(onStart).toHaveBeenCalledTimes(1);

  rerender(
    <CameraStage videoRef={ref} cameraStatus="live" errorText={null} template={strip3}
      session={{ phase: 'countdown', slotIndex: 0, secondsLeft: 2 }} flashKey={0}
      onStart={onStart} onStop={onStop} onRetry={onRetry} />,
  );
  expect(screen.getByText('2')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: 'Berhenti' }));
  expect(onStop).toHaveBeenCalledTimes(1);

  rerender(
    <CameraStage videoRef={ref} cameraStatus="error" errorText="Izinkan kamera, lalu tekan Coba Lagi." template={strip3}
      session={{ phase: 'ready' }} flashKey={0} onStart={onStart} onStop={onStop} onRetry={onRetry} />,
  );
  expect(screen.queryByRole('button', { name: 'Mulai Foto' })).toBeDisabled();
  await userEvent.click(screen.getByRole('button', { name: 'Coba Lagi' }));
  expect(onRetry).toHaveBeenCalledTimes(1);
});

test('result panel wires download and retake actions', async () => {
  const onDownload = vi.fn(), onRetake = vi.fn();
  render(<ResultPanel template={strip3} photos={['a', 'b', 'c']} onDownload={onDownload} onRetake={onRetake} downloading={false} />);
  await userEvent.click(screen.getByRole('button', { name: 'Simpan Foto' }));
  await userEvent.click(screen.getByRole('button', { name: 'Ambil Ulang' }));
  expect(onDownload).toHaveBeenCalledTimes(1);
  expect(onRetake).toHaveBeenCalledTimes(1);
});
