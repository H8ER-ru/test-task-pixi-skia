import { DisplayObject, Point, Container } from 'pixi.js-legacy';
import { hitTest } from './hitTest';

type PointerKind = 'pointerdown' | 'pointerup';

function makeSyntheticEvent(
  kind: PointerKind,
  target: DisplayObject,
  globalX: number,
  globalY: number,
  nativeEvent: PointerEvent,
) {
  const global = new Point(globalX, globalY);
  return {
    type: kind,
    target,
    currentTarget: target,
    global,
    globalX,
    globalY,
    nativeEvent,
    data: { global, originalEvent: nativeEvent }, // legacy v6 shape
    stopPropagation: () => {},
    preventDefault: () => nativeEvent.preventDefault(),
  };
}

function canvasCoords(canvas: HTMLCanvasElement, e: PointerEvent): { x: number; y: number } {
  const rect = canvas.getBoundingClientRect();
  const x = ((e.clientX - rect.left) * canvas.width) / rect.width;
  const y = ((e.clientY - rect.top) * canvas.height) / rect.height;
  return { x, y };
}

export function bindSkiaCanvasEvents(
  canvas: HTMLCanvasElement,
  root: Container,
): () => void {
  const handle = (kind: PointerKind) => (e: PointerEvent) => {
    const { x, y } = canvasCoords(canvas, e);
    const hit = hitTest(root, { x, y });
    if (!hit) return;
    const ev = makeSyntheticEvent(kind, hit, x, y, e);
    (hit.emit as (type: string, ev: unknown) => boolean)(kind, ev);
  };

  const onDown = handle('pointerdown');
  const onUp = handle('pointerup');

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);

  return () => {
    canvas.removeEventListener('pointerdown', onDown);
    canvas.removeEventListener('pointerup', onUp);
  };
}
