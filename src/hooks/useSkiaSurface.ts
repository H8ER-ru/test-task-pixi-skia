import { useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { Container } from 'pixi.js-legacy';
import type { CanvasKit } from '@rollerbird/canvaskit-wasm-pdf';
import { getCanvasKit } from '../canvasKit';
import { SkiaRenderer } from '../SkiaRenderer';
import { BG_COLOR } from '../constants';

export function useSkiaSurface(
  skiaCanvasRef: RefObject<HTMLCanvasElement | null>,
  mainContainerRef: RefObject<Container | null>,
): { kitRef: RefObject<CanvasKit | null>; redrawRef: RefObject<(() => void) | null>; ready: boolean } {
  const kitRef = useRef<CanvasKit | null>(null);
  const redrawRef = useRef<(() => void) | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const skiaCanvas = skiaCanvasRef.current;
    if (!skiaCanvas) return;

    let cancelled = false;
    let cleanupSkia: (() => void) | undefined;

    getCanvasKit().then((kit) => {
      if (cancelled) return;
      kitRef.current = kit;

      const surface = kit.MakeSWCanvasSurface(skiaCanvas);
      if (!surface) {
        console.error('Failed to create Skia surface');
        return;
      }

      const renderer = new SkiaRenderer(kit);
      const skCanvas = surface.getCanvas();

      const redraw = () => {
        const container = mainContainerRef.current;
        if (!container) return;
        container.updateTransform();
        renderer.render(skCanvas, container, BG_COLOR);
        surface.flush();
      };

      redraw();
      redrawRef.current = redraw;
      setReady(true);

      cleanupSkia = () => {
        redrawRef.current = null;
        renderer.dispose();
        surface.delete();
      };
    });

    return () => {
      cancelled = true;
      cleanupSkia?.();
      kitRef.current = null;
    };
  }, []);

  return { kitRef, redrawRef, ready };
}
