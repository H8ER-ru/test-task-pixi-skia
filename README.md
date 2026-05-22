# Pixi.js + Skia demo

Тестовое задание: рендер `PIXI.Container` через Skia (CanvasKit) с экспортом в **векторный** PDF.

Две канвы рисуют одну и ту же Pixi-сцену:
- **левая** — нативный рендер Pixi (canvas-режим, `forceCanvas: true`)
- **правая** — наш `SkiaRenderer` поверх CanvasKit WebAssembly

PDF, который скачивается по кнопке, сгенерирован Skia PDF-бэкендом — содержит реальные векторные команды (`m`, `l`, `re`, `S`), а не растровое изображение.

## Запуск

Требования: **Node.js ≥ 18**, `npm`.

```bash
npm install
npm run dev
```

Vite поднимет дев-сервер на `http://localhost:5173` (порт указан в логе).

### Прочие команды

```bash
npm run build      # production-сборка в dist/
npm run preview    # локальный просмотр продакшен-сборки
npx tsc --noEmit   # тип-чек без эмита
```

## Что внутри

```
src/
├── main.tsx              React bootstrap
├── App.tsx               Сборка UI: 2 канвы + панель кнопок
├── pixiApp.ts            Исходная сцена из ТЗ (g1, g2, g3, g4, subContainer)
├── canvasKit.ts          Синглтон-загрузчик CanvasKit WASM
├── SkiaRenderer.ts       ❤ Рендер PIXI.Container на Skia-канву
├── pdfExport.ts          Экспорт в векторный PDF через Skia PDF backend
├── skiaCanvasEvents.ts   Маршрутизация pointerdown/up DOM → Pixi-листенеры
├── hitTest.ts            Топологический hit-test по дереву Pixi
└── randomShape.ts        Фабрика случайных фигур для кнопки Add
```

## UI

- **Add random shape** — создаёт `PIXI.Graphics` (rect / ellipse / circle / line) со случайными цветом, позицией, поворотом и масштабом. Появляется одновременно на обеих канвасах.
- **Reset** — удаляет все добавленные кнопкой фигуры. Исходная сцена (g1–g4) остаётся.
- **Export PDF** — рисует текущее состояние в `scene.pdf` и скачивает. Открой и зумни на 1000% — линии остаются чёткими.

## События

`g1.pointerdown` и `g2.pointerup` (из ТЗ) срабатывают **на обеих канвасах**:
- На Pixi-канве — через нативный `EventSystem` из `@pixi/events`.
- На Skia-канве — через наш `bindSkiaCanvasEvents`: DOM-событие → hit-test по сцене → `obj.emit(type, syntheticEvent)`.

Сообщения выводятся в консоль браузера.

## Архитектурные заметки

### CanvasKit и PDF

Официальный `canvaskit-wasm` собирается с `skia_enable_pdf=false`, поэтому в нём нет ни `MakePDFDocument`, ни `beginPage/endPage`. В качестве PDF-капабельного билда используется `@rollerbird/canvaskit-wasm-pdf 0.1.3` — community-сборка Skia с включённым PDF-бэкендом. Тарбол лежит в `vendor/` и подключён через `file:`-зависимость, чтобы проект собирался без сети после первичного `npm install`.

В этом билде есть рассинхрон обёртки и embind-биндинга: JS-шим не проставляет внутреннее поле `_rootTag`, если ему не передали `rootTag`, а биндинг его требует. Лечится одной строкой в `pdfExport.ts` — `metadata._rootTag = null`.

### Геометрия Pixi → Skia

`SkiaRenderer` обходит `Container.children`, для каждого узла делает `canvas.save() → applyLocalTransform() → drawNode() → recurse children → canvas.restore()`. Порядок локального трансформа — `T(position) · R(rotation) · S(scale) · K(skew) · T(-pivot)` — точно повторяет формулу Pixi.

Для `PIXI.Graphics` достаём данные из внутреннего `g.geometry.graphicsData[]`. По типу шейпа (SHAPES enum: POLY/RECT/CIRC/ELIP/RREC) строим `SkPath`, потом красим в два прохода: fill + stroke.

Для `PIXI.Sprite` берём `texture.baseTexture.resource.source` (`HTMLImageElement` / canvas), скармливаем в `kit.MakeImageFromCanvasImageSource`, кешируем в `WeakMap<BaseTexture, SkImage>`.

`Paint`, `Path`, `Image` и `Document` — это ручки на wasm-кучу. После использования вызываем `.delete()`, иначе утечка в линейной памяти Skia.

### Hit-test

В `hitTest.ts` рекурсия обходит дерево в обратном порядке (визуально верхний ребёнок первым). Для самого hit-test'а используется `obj.containsPoint(worldPoint)` из Pixi — он сам делает `worldTransform.applyInverse(point)` и тестирует против реальных шейпов, а не AABB.

Линии (`Polygon` с `closeStroke=false`) не кликабельны: у линии нулевая площадь, point-in-polygon вернёт `false`. Это известное ограничение, общее с самим Pixi.

## Версии

| Что              | Версия                          |
|------------------|---------------------------------|
| pixi.js-legacy   | ^7.2.4                          |
| CanvasKit (PDF)  | @rollerbird/canvaskit-wasm-pdf 0.1.3 |
| Vite             | ^6.0.11                         |
| React            | ^19.0.0                         |
| TypeScript       | ^5.7.2                          |
