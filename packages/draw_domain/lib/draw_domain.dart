import 'dart:math';

export 'project_document.dart';

final _random = Random.secure();

String newDocumentId() => List.generate(
  16,
  (_) => _random.nextInt(256).toRadixString(16).padLeft(2, '0'),
).join();

typedef Point = ({double x, double y});

final class Stroke {
  Stroke({
    String? id,
    required Iterable<Point> points,
    required this.argb,
    required this.width,
    this.erase = false,
  }) : id = id ?? newDocumentId(),
       points = List.unmodifiable(points);

  final String id;
  final List<Point> points;
  final int argb;
  final double width;
  final bool erase;
}

final class DrawingLayer {
  DrawingLayer({
    String? id,
    required this.name,
    this.visible = true,
    this.opacity = 1,
    Iterable<Stroke> strokes = const [],
  }) : id = id ?? newDocumentId(),
       strokes = List.unmodifiable(strokes);

  final String id;
  final String name;
  final bool visible;
  final double opacity;
  final List<Stroke> strokes;

  DrawingLayer copyWith({
    bool? visible,
    double? opacity,
    Iterable<Stroke>? strokes,
  }) => DrawingLayer(
    id: id,
    name: name,
    visible: visible ?? this.visible,
    opacity: opacity ?? this.opacity,
    strokes: strokes ?? this.strokes,
  );
}

final class DrawingDocument {
  DrawingDocument({
    this.width = 2048,
    this.height = 2048,
    this.lessonStep = 0,
    required Iterable<DrawingLayer> layers,
  }) : layers = List.unmodifiable(layers);

  factory DrawingDocument.blank() =>
      DrawingDocument(layers: [DrawingLayer(name: 'Layer 1')]);

  final int width;
  final int height;
  final int lessonStep;
  final List<DrawingLayer> layers;

  DrawingDocument withLayers(Iterable<DrawingLayer> layers) => DrawingDocument(
    width: width,
    height: height,
    layers: layers,
    lessonStep: lessonStep,
  );

  DrawingDocument withLessonStep(int step) => DrawingDocument(
    width: width,
    height: height,
    layers: layers,
    lessonStep: step,
  );
}

final class Lesson {
  const Lesson({required this.id, required this.version, required this.title});
  final String id;
  final int version;
  final String title;
}
