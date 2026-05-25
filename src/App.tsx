import { useCallback, useRef, useState } from 'react';
import { Graphics } from 'pixi.js-legacy';
import { downloadContainerAsPdf } from './pdfExport';
import { isDynamic, makeRandomShape } from './randomShape';
import { usePixiScene } from './hooks/usePixiScene';
import { useSkiaSurface } from './hooks/useSkiaSurface';
import { CANVAS_W, CANVAS_H, BG_COLOR } from './constants';

export default function App() {
  const pixiCanvasRef = useRef<HTMLCanvasElement>(null);
  const skiaCanvasRef = useRef<HTMLCanvasElement>(null);

  const mainContainerRef = usePixiScene(pixiCanvasRef, skiaCanvasRef);
  const { kitRef, redrawRef, ready } = useSkiaSurface(skiaCanvasRef, mainContainerRef);

  const [exporting, setExporting] = useState(false);
  const [shapeCount, setShapeCount] = useState(0);

  const onAddShape = useCallback(() => {
    const container = mainContainerRef.current;
    if (!container) return;
    container.addChild(makeRandomShape());
    redrawRef.current?.();
    setShapeCount((n) => n + 1);
  }, []);

  const onReset = useCallback(() => {
    const container = mainContainerRef.current;
    if (!container) return;
    for (const child of [...container.children]) {
      if (isDynamic(child)) {
        container.removeChild(child);
        if (child instanceof Graphics) child.destroy();
      }
    }
    redrawRef.current?.();
    setShapeCount(0);
  }, []);

  const onExport = useCallback(async () => {
    const kit = kitRef.current;
    const container = mainContainerRef.current;
    if (!kit || !container) return;

    setExporting(true);
    try {
      await new Promise<void>((r) => queueMicrotask(r));
      downloadContainerAsPdf(kit, container, 'scene.pdf', {
        width: CANVAS_W,
        height: CANVAS_H,
        background: BG_COLOR,
        metadata: { title: 'Pixi → Skia demo scene', author: 'pixi-skia demo' },
      });
    } catch (err) {
      console.error('PDF export failed:', err);
      alert('PDF export failed — see console.');
    } finally {
      setExporting(false);
    }
  }, []);

  return (
    <div className="app-container">
      <h1>Pixi.js + Skia Demo</h1>

      <div className="controls">
        <button onClick={onAddShape} disabled={!ready}>Add random shape</button>
        <button onClick={onReset} disabled={!ready || shapeCount === 0}>Reset</button>
        <button onClick={onExport} disabled={!ready || exporting}>
          {exporting ? 'Exporting…' : 'Export PDF'}
        </button>
        <span className="shape-count">
          {ready ? `Added shapes: ${shapeCount}` : 'Loading CanvasKit…'}
        </span>
      </div>

      <div className="canvas-wrapper">
        <div className="canvas-item">
          <h3>Pixi Canvas (forceCanvas: true)</h3>
          <canvas ref={pixiCanvasRef} width={CANVAS_W} height={CANVAS_H} />
        </div>
        <div className="canvas-item">
          <h3>Skia Canvas</h3>
          <canvas ref={skiaCanvasRef} width={CANVAS_W} height={CANVAS_H} />
        </div>
      </div>
    </div>
  );
}
