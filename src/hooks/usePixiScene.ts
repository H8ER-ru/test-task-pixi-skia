import { useEffect, useRef } from 'react';
import type { RefObject, MutableRefObject } from 'react';
import * as PIXI from 'pixi.js-legacy';
import { createPixiScene } from '../pixiApp';
import { bindSkiaCanvasEvents } from '../skiaCanvasEvents';

export function usePixiScene(
  pixiCanvasRef: RefObject<HTMLCanvasElement | null>,
  skiaCanvasRef: RefObject<HTMLCanvasElement | null>,
): MutableRefObject<PIXI.Container | null> {
  const mainContainerRef = useRef<PIXI.Container | null>(null);

  useEffect(() => {
    const pixiCanvas = pixiCanvasRef.current;
    const skiaCanvas = skiaCanvasRef.current;
    if (!pixiCanvas || !skiaCanvas) return;

    const { app, mainContainer } = createPixiScene(pixiCanvas);
    mainContainerRef.current = mainContainer;

    const unbindEvents = bindSkiaCanvasEvents(skiaCanvas, mainContainer);

    return () => {
      unbindEvents();
      mainContainerRef.current = null;
      app.destroy(false, { children: true, texture: true, baseTexture: true });
    };
  }, []);

  return mainContainerRef;
}
