import { type DisplayObject, IPointData, Container, Graphics, Sprite} from 'pixi.js-legacy';

export function hitTest(
  root: Container,
  worldPoint: IPointData,
): DisplayObject | null {
  for (let i = root.children.length - 1; i >= 0; i--) {
    const child = root.children[i];
    if (!child.visible || !child.renderable) continue;

    if (child instanceof Container && child.children.length > 0) {
      const inner = hitTest(child, worldPoint);
      if (inner) return inner;
    }

    if (child instanceof Graphics || child instanceof Sprite) {
      if (child.containsPoint(worldPoint)) return child;
    }
  }
  return null;
}
