import type * as PIXI from 'pixi.js-legacy';
import type { CanvasKit, PDFMetadata } from '@rollerbird/canvaskit-wasm-pdf';
import { SkiaRenderer } from './SkiaRenderer';

export interface PdfExportOptions {
  width?: number;
  height?: number;
  background?: number;
  metadata?: PDFMetadata;
}

export function exportContainerToPdf(
  kit: CanvasKit,
  container: PIXI.Container,
  opts: PdfExportOptions = {},
): Uint8Array {
  const width = opts.width ?? 595;
  const height = opts.height ?? 842;

  const metadata: PDFMetadata = {
    title: 'Pixi → Skia PDF Export',
    creator: 'pixi.js + Skia CanvasKit',
    ...opts.metadata,
  };

  // Workaround: @rollerbird/canvaskit-wasm-pdf 0.1.3 shim requires _rootTag on the
  // metadata object even when not supplied — the underlying embind binding will throw otherwise.
  (metadata as PDFMetadata & { _rootTag: null })._rootTag = null;

  const doc = kit.MakePDFDocument(metadata);
  try {
    const canvas = doc.beginPage(width, height);
    const renderer = new SkiaRenderer(kit);
    renderer.render(canvas, container, opts.background);
    renderer.dispose();
    doc.endPage();
    return doc.close();
  } catch (err) {
    doc.abort();
    throw err;
  }
}

export function downloadContainerAsPdf(
  kit: CanvasKit,
  container: PIXI.Container,
  filename = 'scene.pdf',
  opts?: PdfExportOptions,
): void {
  const bytes = exportContainerToPdf(kit, container, opts);
  // Copy out of the wasm heap — CanvasKit may reuse that memory after this call returns.
  const blob = new Blob([new Uint8Array(bytes)], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
