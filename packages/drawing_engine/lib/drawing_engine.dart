import 'package:draw_domain/draw_domain.dart';

Point toDocument(Point viewportPoint, Point origin, double scale) => (
  x: (viewportPoint.x - origin.x) / scale,
  y: (viewportPoint.y - origin.y) / scale,
);

typedef ViewportTransform = ({double zoom, Point pan});

/// Moves the logical anchor under the old focal point to the new focal point.
/// A clamped zoom still keeps the anchor under the user's fingers.
ViewportTransform translateAndScaleViewport({
  required ViewportTransform current,
  required Point center,
  required Point previousFocal,
  required Point focal,
  required double scaleRatio,
}) {
  final zoom = (current.zoom * scaleRatio).clamp(.5, 4.0);
  final ratio = zoom / current.zoom;
  return (
    zoom: zoom,
    pan: (
      x:
          focal.x -
          center.x -
          (previousFocal.x - center.x - current.pan.x) * ratio,
      y:
          focal.y -
          center.y -
          (previousFocal.y - center.y - current.pan.y) * ratio,
    ),
  );
}

final class DrawingHistory {
  DrawingHistory(this._document);

  DrawingDocument _document;
  final List<DrawingDocument> _undo = [];
  final List<DrawingDocument> _redo = [];

  DrawingDocument get document => _document;
  bool get canUndo => _undo.isNotEmpty;
  bool get canRedo => _redo.isNotEmpty;

  void edit(DrawingDocument next) {
    _undo.add(_document);
    if (_undo.length > 100) _undo.removeAt(0);
    _redo.clear();
    _document = next;
  }

  void undo() {
    if (!canUndo) return;
    _redo.add(_document);
    _document = _undo.removeLast();
  }

  void redo() {
    if (!canRedo) return;
    _undo.add(_document);
    _document = _redo.removeLast();
  }
}

typedef StrokeCurve = ({Point control, Point end});

/// Renderer-neutral quadratic segments over the original logical samples.
Iterable<StrokeCurve> strokeCurves(List<Point> points) sync* {
  for (var index = 1; index < points.length; index++) {
    final previous = points[index - 1];
    final current = points[index];
    yield (
      control: previous,
      end: (x: (previous.x + current.x) / 2, y: (previous.y + current.y) / 2),
    );
  }
}
