import {
  BaseTexture,
  Circle,
  Ellipse,
  GraphicsData,
  Polygon,
  Rectangle,
  RoundedRectangle,
  SHAPES,
  Sprite,
  Container,
  DisplayObject,
  Graphics
} from 'pixi.js-legacy';
import type {
  Canvas as SkCanvas,
  CanvasKit,
  Image as SkImage,
  Paint as SkPaint,
  Path as SkPath,
} from '@rollerbird/canvaskit-wasm-pdf';

export class SkiaRenderer {
  private readonly kit: CanvasKit;
  private readonly imageCache = new WeakMap<BaseTexture, SkImage>();

  constructor(kit: CanvasKit) {
    this.kit = kit;
  }

  render(canvas: SkCanvas, root: Container, clearColor?: number): void {
    if (clearColor !== undefined) {
      canvas.clear(this.colorOf(clearColor, 1));
    }
    this.renderNode(canvas, root, 1);
  }

  dispose(): void {}

  private renderNode(canvas: SkCanvas, obj: DisplayObject, parentAlpha: number): void {
    if (!obj.visible || obj.alpha <= 0) return;

    const worldAlpha = parentAlpha * obj.alpha;

    canvas.save();
    this.applyLocalTransform(canvas, obj);

    if (obj instanceof Graphics) {
      this.drawGraphics(canvas, obj, worldAlpha);
    } else if (obj instanceof Sprite) {
      this.drawSprite(canvas, obj, worldAlpha);
    }

    if (obj instanceof Container) {
      for (const child of obj.children) {
        this.renderNode(canvas, child, worldAlpha);
      }
    }

    canvas.restore();
  }

  private applyLocalTransform(canvas: SkCanvas, obj: DisplayObject): void {
    const m = obj.transform.localTransform;
    canvas.concat([m.a, m.c, m.tx, m.b, m.d, m.ty, 0, 0, 1]);
  }

  private drawGraphics(canvas: SkCanvas, g: Graphics, worldAlpha: number): void {
    for (const d of g.geometry.graphicsData) {
      const path = this.buildPath(d);
      if (!path) continue;

      const fill = d.fillStyle;
      if (fill?.visible && fill.alpha > 0) {
        const paint = this.makePaint(fill.color, fill.alpha * worldAlpha, false);
        canvas.drawPath(path, paint);
        paint.delete();
      }

      const line = d.lineStyle;
      if (line?.visible && line.width > 0 && line.alpha > 0) {
        const paint = this.makePaint(line.color, line.alpha * worldAlpha, true);
        paint.setStrokeWidth(line.width);
        canvas.drawPath(path, paint);
        paint.delete();
      }

      path.delete();
    }
  }

  private buildPath(d: GraphicsData): SkPath | null {
    const path = new this.kit.Path();
    switch (d.type as number) {
      case SHAPES.RECT: {
        const r = d.shape as Rectangle;
        path.addRect(this.kit.XYWHRect(r.x, r.y, r.width, r.height));
        return path;
      }
      case SHAPES.CIRC: {
        const c = d.shape as Circle;
        path.addCircle(c.x, c.y, c.radius);
        return path;
      }
      case SHAPES.ELIP: {
        const e = d.shape as Ellipse;
        path.addOval(this.kit.LTRBRect(e.x - e.width, e.y - e.height, e.x + e.width, e.y + e.height));
        return path;
      }
      case SHAPES.RREC: {
        const rr = d.shape as RoundedRectangle;
        path.addRRect(
          this.kit.RRectXY(this.kit.XYWHRect(rr.x, rr.y, rr.width, rr.height), rr.radius, rr.radius),
        );
        return path;
      }
      case SHAPES.POLY: {
        const poly = d.shape as Polygon;
        const pts = poly.points;
        if (pts.length < 2) {
          path.delete();
          return null;
        }
        path.moveTo(pts[0], pts[1]);
        for (let j = 2; j < pts.length; j += 2) {
          path.lineTo(pts[j], pts[j + 1]);
        }
        if (poly.closeStroke) path.close();
        return path;
      }
      default:
        path.delete();
        return null;
    }
  }

  private drawSprite(canvas: SkCanvas, sprite: Sprite, worldAlpha: number): void {
    const img = this.imageFromTexture(sprite.texture.baseTexture);
    if (!img) return;

    const frame = sprite.texture.frame;
    const w = sprite.width;
    const h = sprite.height;
    const offX = -sprite.anchor.x * w;
    const offY = -sprite.anchor.y * h;

    const src = this.kit.XYWHRect(frame.x, frame.y, frame.width, frame.height);
    const dst = this.kit.XYWHRect(offX, offY, w, h);

    const paint = new this.kit.Paint();
    paint.setAntiAlias(true);
    if (worldAlpha < 1) {
      paint.setColor(this.kit.Color(255, 255, 255, worldAlpha));
    }
    canvas.drawImageRect(img, src, dst, paint);
    paint.delete();
  }

  private imageFromTexture(base: BaseTexture): SkImage | null {
    const cached = this.imageCache.get(base);
    if (cached) return cached;

    const source = (base.resource as { source?: CanvasImageSource } | undefined)?.source;
    if (!source) return null;

    try {
      const img = this.kit.MakeImageFromCanvasImageSource(source);
      this.imageCache.set(base, img);
      return img;
    } catch {
      return null;
    }
  }

  private makePaint(rgb: number, alpha: number, stroke: boolean): SkPaint {
    const paint = new this.kit.Paint();
    paint.setAntiAlias(true);
    paint.setStyle(stroke ? this.kit.PaintStyle.Stroke : this.kit.PaintStyle.Fill);
    paint.setColor(this.colorOf(rgb, alpha));
    return paint;
  }

  private colorOf(rgb: number, alpha: number): Float32Array {
    const r = (rgb >> 16) & 0xff;
    const g = (rgb >> 8) & 0xff;
    const b = rgb & 0xff;
    return this.kit.Color(r, g, b, Math.max(0, Math.min(1, alpha)));
  }
}
