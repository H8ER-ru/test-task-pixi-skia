import * as PIXI from 'pixi.js-legacy';
import { CANVAS_W, CANVAS_H } from './constants';

const PALETTE = [
  0xff5252, 0xffb142, 0xfff200, 0x33d17a, 0x33b5e5,
  0x6a5acd, 0xff66c4, 0xff9966, 0x8e44ad, 0x16a085,
];

function rand(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function pickColor(): number {
  return PALETTE[Math.floor(Math.random() * PALETTE.length)];
}

type ShapeKind = 'rect' | 'ellipse' | 'circle' | 'line';

function pickKind(): ShapeKind {
  const r = Math.random();
  if (r < 0.3) return 'rect';
  if (r < 0.55) return 'ellipse';
  if (r < 0.8) return 'circle';
  return 'line';
}

export function makeRandomShape(): PIXI.Graphics {
  const g = new PIXI.Graphics();
  const kind = pickKind();
  const color = pickColor();

  switch (kind) {
    case 'rect': {
      const w = rand(30, 140);
      const h = rand(30, 140);
      g.beginFill(color, rand(0.4, 0.9)).drawRect(-w / 2, -h / 2, w, h).endFill();
      break;
    }
    case 'ellipse': {
      const rx = rand(20, 90);
      const ry = rand(20, 90);
      g.beginFill(color, rand(0.4, 0.9)).drawEllipse(0, 0, rx, ry).endFill();
      break;
    }
    case 'circle': {
      const r = rand(15, 70);
      g.beginFill(color, rand(0.4, 0.9)).drawCircle(0, 0, r).endFill();
      break;
    }
    case 'line': {
      const len = rand(60, 220);
      const width = rand(2, 10);
      g.lineStyle(width, color, 1).moveTo(-len / 2, 0).lineTo(len / 2, 0);
      break;
    }
  }

  g.position.set(rand(60, CANVAS_W - 60), rand(60, CANVAS_H - 60));
  g.angle = rand(-60, 60);
  const s = rand(0.7, 1.4);
  g.scale.set(s, s);

  (g as PIXI.Graphics & { __dynamic?: boolean }).__dynamic = true;

  return g;
}

export function isDynamic(obj: PIXI.DisplayObject): boolean {
  return (obj as { __dynamic?: boolean }).__dynamic === true;
}
