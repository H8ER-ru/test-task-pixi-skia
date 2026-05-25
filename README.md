# Pixi.js + Skia demo

Тестовое задание: рендер `PIXI.Container` через Skia (CanvasKit) с экспортом в **векторный** PDF.

Две канвы рисуют одну и ту же Pixi-сцену:
- **левая** — нативный рендер Pixi (canvas-режим, `forceCanvas: true`)
- **правая** — наш `SkiaRenderer` поверх CanvasKit WebAssembly

## Запуск

```bash
npm install
npm run dev
```

## Что внутри

```
src/
├── main.tsx              React bootstrap
├── App.tsx               Сборка UI: 2 канвы + панель кнопок
├── constants.ts          Размеры канвы и цвет фона
├── pixiApp.ts            Исходная сцена
├── canvasKit.ts          Синглтон-загрузчик CanvasKit WASM
├── SkiaRenderer.ts       (!) Рендер PIXI.Container на Skia-канву
├── pdfExport.ts          Экспорт в векторный PDF через Skia PDF backend
├── skiaCanvasEvents.ts   Маршрутизация pointerdown/up DOM → Pixi-листенеры
├── hitTest.ts            Топологический hit-test по дереву Pixi
├── randomShape.ts        Фабрика случайных фигур для кнопки Add
├── hooks/
│   ├── usePixiScene.ts   Хук: инициализация Pixi-сцены + байндинг событий на Skia-канву
│   └── useSkiaSurface.ts Хук: загрузка CanvasKit, создание Surface, redraw-ref
└── utils/
    └── index.ts          drawRectCorners — рисование прямоугольника с выборочными скруглениями
```

## UI

- **Add random shape** — создаёт `PIXI.Graphics` (rect / ellipse / circle / line) со случайными цветом, позицией, поворотом и масштабом. Появляется одновременно на обеих канвасах.
- **Reset** — удаляет все добавленные кнопкой фигуры. Исходная сцена остаётся.
- **Export PDF** — рисует текущее состояние в `scene.pdf` и скачивает. Открой и зумни на 1000% — линии остаются чёткими.
