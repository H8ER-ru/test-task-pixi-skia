import CanvasKitInit, { type CanvasKit } from '@rollerbird/canvaskit-wasm-pdf';
import canvasKitWasmUrl from '@rollerbird/canvaskit-wasm-pdf/bin/canvaskit.wasm?url';

let cached: CanvasKit | null = null;
let inflight: Promise<CanvasKit> | null = null;

export function getCanvasKit(): Promise<CanvasKit> {
  if (cached) return Promise.resolve(cached);
  if (inflight) return inflight;
  inflight = CanvasKitInit({ locateFile: () => canvasKitWasmUrl }).then((kit) => {
    cached = kit;
    return kit;
  });
  return inflight;
}
