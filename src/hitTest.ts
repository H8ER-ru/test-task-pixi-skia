import * as PIXI from 'pixi.js-legacy';

export function hitTest(
  root: PIXI.Container,
  worldPoint: PIXI.IPointData,
): PIXI.DisplayObject | null {
  for (let i = root.children.length - 1; i >= 0; i--) {
    const child = root.children[i];
    if (!child.visible || child.renderable === false) continue;

    if (child instanceof PIXI.Container && child.children.length > 0) {
      const inner = hitTest(child, worldPoint);
      if (inner) return inner;
    }

    if (child instanceof PIXI.Graphics || child instanceof PIXI.Sprite) {
      if (child.containsPoint(worldPoint)) return child;
    }
  }
  return null;
}
