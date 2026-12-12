import 'dart:convert';
import 'dart:js_interop';
import 'dart:math' as math;
import 'package:flutter/material.dart';

@JS()
external void dbOpen(JSFunction callback);
@JS()
external void dbApply(JSString stroke);
@JS()
external void dbUndo();
@JS()
external void dbRedo();
@JS()
external void dbDownload();
@JS()
external void dbRestore(JSFunction callback);
@JS()
external void dbRelease(JSFunction callback);
@JS('dbGetDrawingBounds')
external set dbGetDrawingBounds(JSFunction? callback);

@JS()
external bool get dbCalibrationEnabled;
@JS()
external JSString get dbCalibrationFlat;
@JS()
external JSString get dbCalibrationWhite;
@JS()
external double get dbCalibrationY;
@JS()
external set dbSetFlatTarget(JSFunction? callback);
@JS()
external void dbRecordCalibrationPaint();

@JS('performance.mark')
external void mark(JSString name);

void main() => runApp(const MaterialApp(home: Editor()));

class InkPainter extends CustomPainter {
  InkPainter(this.doc, this.preview, this.zoom, this.pan, this.flatTarget);
  final Map<String, dynamic> doc;
  final Map<String, dynamic>? preview;
  final double zoom;
  final double pan;
  final Map<String, dynamic>? flatTarget;

  @override
  void paint(Canvas canvas, Size size) {
    final target = flatTarget;
    if (target != null) {
      final columns = target['columns'] as int;
      final patchWidth = size.width / columns;
      final patchHeight = size.height / (target['rows'] as int);
      final patches = target['patches'] as List;
      void patch(int index, String hex, double opacity) {
        final rgba = Color(0xff000000 | int.parse(hex.substring(1), radix: 16));
        canvas.drawRect(Rect.fromLTWH(index % columns * patchWidth,
            (index ~/ columns) * patchHeight, patchWidth, patchHeight),
            Paint()..color = rgba.withValues(alpha: opacity));
      }
      for (var index = 0; index < patches.length; index++) {
        patch(index, patches[index] as String, 1);
      }
      final overlay = target['composite'];
      patch(overlay['index'] as int, overlay['color'] as String, (overlay['opacity'] as num).toDouble());
      dbRecordCalibrationPaint();
      return;
    }
    final bounds = Offset.zero & size;
    final scale = size.width * zoom / (doc['width'] as int);
    canvas.save();
    canvas.clipRect(bounds);
    canvas.drawRect(bounds, Paint()..color = Colors.white);
    canvas.drawRect(Rect.fromLTWH(0, size.height * .45, size.width, size.height * .10),
        Paint()..color = const Color(0xffd9def0));
    canvas.saveLayer(bounds, Paint());
    canvas.translate(pan, 0);
    canvas.scale(scale);
    for (final s in [...doc['strokes'] as List, if (preview != null) preview]) {
      final points = s['points'] as List;
      final width = (s['width'] as num).toDouble();
      final brush = Paint()
        ..color = Color(0xff000000 | int.parse((s['color'] as String).substring(1), radix: 16))
        ..strokeWidth = width
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round
        ..blendMode = s['tool'] == 'erase' ? BlendMode.dstOut : BlendMode.srcOver;
      Offset offset(List q) => Offset((q[0] as num).toDouble(), (q[1] as num).toDouble());
      var old = offset(points.first);
      if (points.length == 1) {
        canvas.drawCircle(old, width / 2, brush);
      } else {
        final path = Path()..moveTo(old.dx, old.dy);
        for (final q in points.skip(1)) {
          final next = offset(q);
          path.quadraticBezierTo(old.dx, old.dy, (old.dx + next.dx) / 2, (old.dy + next.dy) / 2);
          old = next;
        }
        path.lineTo(old.dx, old.dy);
        canvas.drawPath(path, brush..style = PaintingStyle.stroke);
      }
    }
    canvas.restore();
    canvas.restore();
    mark('db-render-submitted'.toJS);
    if (dbCalibrationEnabled) dbRecordCalibrationPaint();
  }

  @override
  bool shouldRepaint(covariant InkPainter oldDelegate) => true;
}

class Editor extends StatefulWidget {
  const Editor({super.key});
  @override
  State<Editor> createState() => _EditorState();
}

class _EditorState extends State<Editor> {
  Map<String, dynamic> doc = {'width': 2048, 'strokes': []};
  Map<String, dynamic>? preview;
  int? pointer;
  double zoom = 1;
  double pan = 0;
  double width = 5;
  String color = '#243d8f';
  bool erase = false;
  String status = 'Opening';
  Map<String, dynamic>? flatTarget;
  final drawingKey = GlobalKey();
  late final JSFunction openCallback;
  late final JSFunction errorCallback;

  @override
  void initState() {
    super.initState();
    openCallback = ((JSString model, JSString message) {
      if (!mounted) return;
      setState(() {
        if (model.toDart.isNotEmpty) doc = jsonDecode(model.toDart) as Map<String, dynamic>;
        status = message.toDart;
      });
    }).toJS;
    errorCallback = ((JSString message) {
      if (mounted) setState(() => status = message.toDart);
    }).toJS;
    dbGetDrawingBounds = (() {
      final box = drawingKey.currentContext?.findRenderObject();
      if (box is! RenderBox || !box.attached || !box.hasSize) return null;
      final origin = box.localToGlobal(Offset.zero);
      return jsonEncode({'x': origin.dx, 'y': origin.dy,
        'width': box.size.width, 'height': box.size.height}).toJS;
    }).toJS;
    if (dbCalibrationEnabled) {
      dbSetFlatTarget = ((JSString target) {
        if (mounted) setState(() => flatTarget = target.toDart == 'reference'
            ? null : jsonDecode((target.toDart == 'white' ? dbCalibrationWhite : dbCalibrationFlat).toDart)
                as Map<String, dynamic>);
      }).toJS;
    }
    dbOpen(openCallback);
  }

  @override
  void dispose() {
    dbGetDrawingBounds = null;
    if (dbCalibrationEnabled) dbSetFlatTarget = null;
    super.dispose();
  }

  List<int> sample(PointerEvent event, double canvasSize) {
    final limit = doc['width'] as int;
    final scale = canvasSize * zoom / limit;
    int bound(double x) => (x / scale).round().clamp(0, limit);
    return [bound(event.localPosition.dx - pan), bound(event.localPosition.dy),
      (event.pressure * 100).round().clamp(0, 100), event.timeStamp.inMilliseconds];
  }

  Widget button(String title, VoidCallback onPressed) => TextButton(onPressed: onPressed, child: Text(title));

  @override
  Widget build(BuildContext context) {
    final viewport = MediaQuery.sizeOf(context);
    final dimension = dbCalibrationEnabled ? 512.0 : math.min(viewport.width - 24, viewport.height * .7);
    final surface = Semantics(label: 'Drawing canvas', child: Listener(
            behavior: HitTestBehavior.opaque,
            onPointerDown: (e) {
              if (pointer != null || status.startsWith('Read only')) return;
              setState(() {
                pointer = e.pointer;
                preview = {'tool': erase ? 'erase' : 'ink', 'color': color,
                  'width': width.round(), 'points': [sample(e, dimension)]};
              });
            },
            onPointerMove: (e) {
              if (pointer == e.pointer) setState(() => (preview!['points'] as List).add(sample(e, dimension)));
            },
            onPointerUp: (e) {
              if (pointer != e.pointer) return;
              final stroke = preview;
              setState(() { pointer = null; preview = null; });
              if (stroke != null) dbApply(jsonEncode(stroke).toJS);
            },
            onPointerCancel: (e) {
              if (pointer == e.pointer) setState(() { pointer = null; preview = null; });
            },
            child: CustomPaint(key: drawingKey, size: Size.square(dimension),
                painter: InkPainter(doc, preview, zoom, pan, flatTarget)),
          ));
    if (dbCalibrationEnabled) {
      return Scaffold(body: Padding(padding: EdgeInsets.only(top: dbCalibrationY),
          child: Align(alignment: Alignment.topLeft, child: surface)));
    }
    return Scaffold(
      body: SafeArea(child: SingleChildScrollView(
        padding: const EdgeInsets.all(12),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          const Text('Draw Buddy Flutter benchmark'),
          Wrap(children: [
            button('Ink', () => setState(() => erase = false)),
            button('Eraser', () => setState(() => erase = true)),
            DropdownButton<String>(value: color, onChanged: (value) => setState(() => color = value!), items: const [
              DropdownMenuItem(value: '#243d8f', child: Text('Blue')),
              DropdownMenuItem(value: '#bd4492', child: Text('Purple')),
              DropdownMenuItem(value: '#17866d', child: Text('Green')),
              DropdownMenuItem(value: '#e79839', child: Text('Orange')),
            ]),
            SizedBox(width: 140, child: Semantics(label: 'Brush width', child:
              Slider(value: width, min: 1, max: 64, divisions: 63, onChanged: (value) => setState(() => width = value)))),
            button('Undo', () => dbUndo()), button('Redo', () => dbRedo()),
            button('Zoom in', () => setState(() => zoom = math.min(4, zoom * 1.25))),
            button('Zoom out', () => setState(() => zoom = math.max(.25, zoom / 1.25))),
            button('Pan left', () => setState(() => pan -= 20)),
            button('Pan right', () => setState(() => pan += 20)),
            button('Download backup', () => dbDownload()),
            button('Restore', () => dbRestore(errorCallback)),
            button('Release writer', () => dbRelease(errorCallback)),
            button('Acquire writer', () => dbOpen(openCallback)),
          ]),
          Semantics(liveRegion: true, child: Text(status)),
          surface,
        ]),
      )),
    );
  }
}
