import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:draw_domain/draw_domain.dart';
import 'package:drawing_engine/drawing_engine.dart';
import 'package:flutter/painting.dart';

/// Draws editable layers only. The calling surface owns backgrounds and guides.
void paintDrawing(
  Canvas canvas,
  DrawingDocument document, {
  int? active,
  Stroke? preview,
}) {
  final bounds = Rect.fromLTWH(
    0,
    0,
    document.width.toDouble(),
    document.height.toDouble(),
  );
  canvas.save();
  canvas.clipRect(bounds);
  for (final (index, layer) in document.layers.indexed) {
    if (!layer.visible || layer.opacity == 0) continue;
    final current = index == active ? preview : null;
    if (layer.strokes.isEmpty && current == null) continue;
    canvas.saveLayer(
      bounds,
      Paint()..color = const Color(0xffffffff).withValues(alpha: layer.opacity),
    );
    for (final stroke in layer.strokes) {
      _paintStroke(canvas, stroke);
    }
    if (current != null) _paintStroke(canvas, current);
    canvas.restore();
  }
  canvas.restore();
}

void _paintStroke(Canvas canvas, Stroke stroke) {
  final points = stroke.points;
  if (points.isEmpty) return;
  final first = points.first;
  final paint = Paint()
    ..color = Color(stroke.argb)
    ..blendMode = stroke.erase ? BlendMode.dstOut : BlendMode.srcOver
    ..strokeWidth = stroke.width
    ..strokeCap = StrokeCap.round
    ..strokeJoin = StrokeJoin.round;
  if (points.length == 1) {
    canvas.drawCircle(Offset(first.x, first.y), stroke.width / 2, paint);
    return;
  }
  final path = Path()..moveTo(first.x, first.y);
  for (final curve in strokeCurves(points)) {
    path.quadraticBezierTo(
      curve.control.x,
      curve.control.y,
      curve.end.x,
      curve.end.y,
    );
  }
  path.lineTo(points.last.x, points.last.y);
  canvas.drawPath(path, paint..style = PaintingStyle.stroke);
}

/// Native resolution PNG. JPEG delivery uses a white-backed PNG as its input.
Future<Uint8List> renderDrawingPng(
  DrawingDocument document, {
  bool whiteBackground = false,
}) async {
  final width = document.width;
  final height = document.height;
  if (width < 1 || height < 1 || width > 4096 || height > 4096) {
    throw ArgumentError('The canvas exceeds the supported export dimensions.');
  }
  final recorder = ui.PictureRecorder();
  final canvas = Canvas(recorder);
  if (whiteBackground) canvas.drawColor(const Color(0xffffffff), BlendMode.src);
  paintDrawing(canvas, document);
  final picture = recorder.endRecording();
  try {
    final image = await picture.toImage(width, height);
    try {
      final encoded = await image.toByteData(format: ui.ImageByteFormat.png);
      if (encoded == null) throw StateError('PNG encoding failed.');
      return encoded.buffer.asUint8List(
        encoded.offsetInBytes,
        encoded.lengthInBytes,
      );
    } finally {
      image.dispose();
    }
  } finally {
    picture.dispose();
  }
}
