import { Application, Container, Graphics, TextStyle, Text } from 'pixi.js-legacy';
import { CANVAS_W, CANVAS_H, BG_COLOR } from './constants';
import { drawRectCorners } from "./utils";

export function createPixiScene(canvas: HTMLCanvasElement) {
  const app = new Application({
    view: canvas,
    width: CANVAS_W,
    height: CANVAS_H,
    backgroundColor: BG_COLOR,
    forceCanvas: true,
    antialias: true,
  })

  const mainContainer = new Container();

  const logo = new Graphics();
  logo.beginFill(0xF08246);

  const elementHeight = 36;
  const elementWidth = 115;
  const radius = elementHeight / 2;
  const gap = 11;

  const stripeX = -elementWidth / 2;
  const diagCorners = { tl: true, br: true };
  const antiDiagCorners = { tr: true, bl: true };

  drawRectCorners({
    graphics: logo,
    x: stripeX,
    y: -(elementHeight * 1.5 + gap),
    width: elementWidth,
    height: elementHeight,
    radius,
    corners: diagCorners,
  });
  drawRectCorners({
    graphics: logo,
    x: stripeX,
    y: -elementHeight / 2,
    width: elementWidth,
    height: elementHeight,
    radius,
    corners: antiDiagCorners,
  });
  drawRectCorners({
    graphics: logo,
    x: stripeX,
    y: elementHeight / 2 + gap,
    width: elementWidth,
    height: elementHeight,
    radius,
    corners: diagCorners,
  });

  logo.endFill();
  logo.angle = -45;
  logo.eventMode = 'static';
  logo.cursor = 'pointer';
  logo.on('pointerdown', () => console.log('Logo pointerdown!'));

  const textStyle = new TextStyle({
    fontFamily: ['Arial', 'sans-serif'],
    fontSize: 90,
    fill: '#2c2c2c',
    fontWeight: 'bold',
    letterSpacing: -1,
  });

  const text = new Text('эсборд', textStyle);
  text.anchor.set(0, 0.5);
  text.position.set(100, 0);
  text.eventMode = 'static';
  text.cursor = 'pointer';
  text.on('pointerup', () => console.log('Text pointerup!'));

  mainContainer.addChild(logo, text);

  mainContainer.position.set(CANVAS_W / 2 - mainContainer.width / 2, CANVAS_H / 2);

  app.stage.addChild(mainContainer);

  return { app, mainContainer };
}
