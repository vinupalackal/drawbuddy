import 'dart:io';

import 'package:draw_domain/draw_domain.dart';
import 'package:drawing_engine/drawing_engine.dart';

void check(bool condition, String label) {
  if (!condition) throw StateError(label);
  stdout.writeln('PASS $label');
}

void main() {
  check(
    toDocument((x: 14, y: 28), (x: 4, y: 8), 2) == (x: 5.0, y: 10.0),
    'viewport mapping',
  );
  final viewport = translateAndScaleViewport(
    current: (zoom: 1, pan: (x: 10, y: -5)),
    center: (x: 100, y: 100),
    previousFocal: (x: 120, y: 105),
    focal: (x: 150, y: 130),
    scaleRatio: 2,
  );
  check(
    viewport == (zoom: 2.0, pan: (x: 30.0, y: 10.0)),
    'pinch scales around its moving focal point',
  );
  final anchor = toDocument(
    (x: 150, y: 130),
    (x: 100 + viewport.pan.x, y: 100 + viewport.pan.y),
    viewport.zoom,
  );
  check(anchor == (x: 10.0, y: 10.0), 'pinch preserves the logical ink anchor');
  final clamped = translateAndScaleViewport(
    current: viewport,
    center: (x: 100, y: 100),
    previousFocal: (x: 150, y: 130),
    focal: (x: 150, y: 130),
    scaleRatio: 10,
  );
  check(
    clamped == (zoom: 4.0, pan: (x: 10.0, y: -10.0)),
    'zoom clamp preserves the focal anchor',
  );
  final panned = translateAndScaleViewport(
    current: viewport,
    center: (x: 100, y: 100),
    previousFocal: (x: 150, y: 130),
    focal: (x: 166, y: 118),
    scaleRatio: 1,
  );
  check(
    panned == (zoom: 2.0, pan: (x: 46.0, y: -2.0)),
    'constant contact spacing translates without scaling',
  );
  final minimum = translateAndScaleViewport(
    current: viewport,
    center: (x: 100, y: 100),
    previousFocal: (x: 150, y: 130),
    focal: (x: 150, y: 130),
    scaleRatio: .1,
  );
  check(
    minimum == (zoom: .5, pan: (x: 45.0, y: 25.0)) &&
        toDocument(
              (x: 150, y: 130),
              (x: 100 + minimum.pan.x, y: 100 + minimum.pan.y),
              minimum.zoom,
            ) ==
            anchor,
    'minimum clamp preserves the focal anchor',
  );
  final points = [(x: 0.0, y: 2.0), (x: 4.0, y: 6.0), (x: 8.0, y: 2.0)];
  final curves = strokeCurves(points).toList();
  check(
    curves.first.end == (x: 2.0, y: 4.0) && curves.last.control == points[1],
    'quadratic smoothing',
  );
  final blank = DrawingDocument.blank();
  final stroke = Stroke(points: [(x: 5, y: 6)], argb: 0xff223344, width: 8);
  final history = DrawingHistory(blank);
  final ink = blank.withLayers([
    blank.layers.single.copyWith(strokes: [stroke]),
  ]);
  history.edit(ink);
  check(
    history.document.layers.single.strokes.single == stroke,
    'editable ink',
  );
  final paint = ink.layers.single;
  final overlay = DrawingLayer(name: 'Overlay', opacity: .5);
  final composed = ink.withLayers([overlay, paint.copyWith(visible: false)]);
  history.edit(composed);
  check(
    history.document.layers.first.id == overlay.id &&
        history.document.layers.first.opacity == .5 &&
        history.document.layers.last.id == paint.id &&
        !history.document.layers.last.visible,
    'layer order, opacity and visibility remain separate document properties',
  );
  history.undo();
  check(identical(history.document, ink), 'undo restores layer state');
  history.redo();
  check(identical(history.document, composed), 'redo restores layer state');
  history.undo();
  history.undo();
  check(identical(history.document, blank), 'undo restores document');
  history.redo();
  check(identical(history.document, ink), 'redo restores document');
  history.undo();
  history.edit(blank.withLayers([DrawingLayer(name: 'Replacement')]));
  check(!history.canRedo, 'new edit invalidates redo');
  for (var i = 0; i < 110; i++) {
    history.edit(blank.withLayers([DrawingLayer(name: 'Layer $i')]));
  }
  var count = 0;
  while (history.canUndo) {
    history.undo();
    count++;
  }
  check(count == 100, 'bounded session history');
}
