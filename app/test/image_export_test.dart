import 'dart:ui' as ui;

import 'package:draw_buddy/drawing_render.dart';
import 'package:draw_domain/draw_domain.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  testWidgets('full-canvas PNG preserves visibility, erase and alpha', (
    tester,
  ) async {
    final drawing = DrawingDocument(
      width: 40,
      height: 30,
      layers: [
        DrawingLayer(
          name: 'Base',
          strokes: [
            Stroke(points: [(x: 8, y: 8)], argb: 0xffff0000, width: 10),
            Stroke(points: [(x: 24, y: 8)], argb: 0xffff0000, width: 10),
          ],
        ),
        DrawingLayer(
          name: 'Top',
          opacity: .5,
          strokes: [
            Stroke(points: [(x: 8, y: 8)], argb: 0xff0000ff, width: 10),
            Stroke(points: [(x: 24, y: 8)], argb: 0xff0000ff, width: 10),
            Stroke(
              points: [(x: 24, y: 8)],
              argb: 0xff000000,
              width: 4,
              erase: true,
            ),
          ],
        ),
        DrawingLayer(
          name: 'Hidden',
          visible: false,
          strokes: [
            Stroke(points: [(x: 34, y: 24)], argb: 0xff00ff00, width: 6),
          ],
        ),
      ],
    );

    Future<void> inspect(bool white) async {
      final bytes = await renderDrawingPng(drawing, whiteBackground: white);
      expect(bytes.take(8), [137, 80, 78, 71, 13, 10, 26, 10]);
      final codec = await ui.instantiateImageCodec(bytes);
      try {
        final frame = await codec.getNextFrame();
        final image = frame.image;
        try {
          expect((image.width, image.height), (40, 30));
          final pixels = (await image.toByteData(
            format: ui.ImageByteFormat.rawRgba,
          ))!;
          List<int> at(int x, int y) =>
              List.generate(4, (c) => pixels.getUint8((y * 40 + x) * 4 + c));
          expect(at(8, 8)[0], closeTo(127, 2));
          expect(at(8, 8)[2], closeTo(128, 2));
          expect(at(24, 8), [255, 0, 0, 255]);
          expect(at(34, 24), white ? [255, 255, 255, 255] : [0, 0, 0, 0]);
        } finally {
          image.dispose();
        }
      } finally {
        codec.dispose();
      }
    }

    await tester.runAsync(() async {
      await inspect(false);
      await inspect(true);
    });
  });
}
