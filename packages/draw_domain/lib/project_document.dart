import 'dart:convert';

import 'draw_domain.dart';

final class DrawingProject {
  const DrawingProject({
    required this.id,
    required this.name,
    required this.created,
    required this.modified,
    required this.revision,
    required this.document,
    this.contentId,
  });

  factory DrawingProject.create(
    String name, {
    DrawingDocument? document,
    String? contentId,
  }) {
    final now = DateTime.now().toUtc();
    return DrawingProject(
      id: newDocumentId(),
      name: name,
      created: now,
      modified: now,
      revision: 0,
      document: document ?? DrawingDocument.blank(),
      contentId: contentId,
    );
  }

  final String id, name;
  final DateTime created, modified;
  final int revision;
  final DrawingDocument document;
  final String? contentId;

  DrawingProject next({DrawingDocument? document, String? name}) {
    final now = DateTime.now().toUtc();
    return DrawingProject(
      id: id,
      name: name ?? this.name,
      created: created,
      modified: now.isBefore(modified) ? modified : now,
      revision: revision + 1,
      document: document ?? this.document,
      contentId: contentId,
    );
  }
}

abstract final class ProjectCodec {
  static const _precision = 1000000;
  static const maxBytes = 12 * 1024 * 1024;

  static String encode(DrawingProject p) {
    final data = jsonEncode({
      'schema': 1,
      'id': p.id,
      'name': p.name,
      'created': p.created.toUtc().toIso8601String(),
      'modified': p.modified.toUtc().toIso8601String(),
      'revision': p.revision,
      'contentId': p.contentId,
      'width': p.document.width,
      'height': p.document.height,
      if (p.document.lessonStep != 0) 'lessonStep': p.document.lessonStep,
      'layers': [
        for (final l in p.document.layers)
          {
            'id': l.id,
            'name': l.name,
            'visible': l.visible,
            'opacity': _fixed(l.opacity, 0, 1),
            'strokes': [
              for (final s in l.strokes)
                {
                  'id': s.id,
                  'argb': s.argb,
                  'width': _fixed(s.width, .01, 4096),
                  'erase': s.erase,
                  'points': [
                    for (final point in s.points)
                      [
                        _fixed(point.x, 0, p.document.width),
                        _fixed(point.y, 0, p.document.height),
                      ],
                  ],
                },
            ],
          },
      ],
    });
    return jsonEncode({'project': data, 'crc32': _checksum(utf8.encode(data))});
  }

  static DrawingProject decode(String text) {
    if (text.length > maxBytes || utf8.encode(text).length > maxBytes) {
      throw const FormatException('Project exceeds the import limit.');
    }
    final wrapper = jsonDecode(text);
    if (wrapper is! Map<String, dynamic> || wrapper['project'] is! String) {
      throw const FormatException('Invalid backup envelope.');
    }
    final data = wrapper['project'] as String;
    if (wrapper['crc32'] != _checksum(utf8.encode(data))) {
      throw const FormatException('Project checksum mismatch.');
    }
    final p = jsonDecode(data);
    if (p is! Map<String, dynamic> || p['schema'] != 1 || p['schema'] is! int) {
      throw const FormatException('Unsupported project version.');
    }
    final id = _id(p['id']);
    final created = _timestamp(p['created']);
    final modified = _timestamp(p['modified']);
    if (modified.isBefore(created))
      throw const FormatException('Invalid date order.');
    final w = _int(p['width'], 1, 4096);
    final h = _int(p['height'], 1, 4096);
    final rawLayers = p['layers'];
    if (rawLayers is! List || rawLayers.isEmpty || rawLayers.length > 64) {
      throw const FormatException('Invalid layer list.');
    }
    final ids = <String>{};
    String unique(Object? value) {
      final valueId = _id(value);
      if (!ids.add(valueId))
        throw const FormatException('Duplicate drawing identifier.');
      return valueId;
    }

    var remaining = 250000;
    final layers = <DrawingLayer>[];
    for (final l in rawLayers) {
      if (l is! Map || l['visible'] is! bool || l['strokes'] is! List) {
        throw const FormatException('Invalid layer.');
      }
      final layerId = unique(l['id']);
      final strokes = <Stroke>[];
      for (final s in l['strokes'] as List) {
        if (s is! Map || s['erase'] is! bool || s['points'] is! List) {
          throw const FormatException('Invalid stroke.');
        }
        final points = s['points'] as List;
        remaining -= points.length;
        if (points.isEmpty || remaining < 0)
          throw const FormatException('Invalid stroke size.');
        strokes.add(
          Stroke(
            id: unique(s['id']),
            argb: _int(s['argb'], 0, 0xffffffff),
            width: _unfixed(s['width'], .01, 4096),
            erase: s['erase'] as bool,
            points: [for (final xy in points) _point(xy, w, h)],
          ),
        );
      }
      layers.add(
        DrawingLayer(
          id: layerId,
          name: _name(l['name']),
          visible: l['visible'] as bool,
          opacity: _unfixed(l['opacity'], 0, 1),
          strokes: strokes,
        ),
      );
    }
    return DrawingProject(
      id: id,
      name: _name(p['name']),
      created: created,
      modified: modified,
      revision: _int(p['revision'], 0, 0x1ffffffffffffe),
      document: DrawingDocument(
        width: w,
        height: h,
        layers: layers,
        lessonStep: p.containsKey('lessonStep')
            ? _int(p['lessonStep'], 0, 1024)
            : 0,
      ),
      contentId: p['contentId'] == null ? null : _name(p['contentId']),
    );
  }

  static String _checksum(List<int> bytes) {
    var crc = 0xffffffff;
    for (final byte in bytes) {
      crc ^= byte;
      for (var i = 0; i < 8; i++) {
        crc = (crc >>> 1) ^ ((crc & 1) == 1 ? 0xedb88320 : 0);
      }
    }
    return ((crc ^ 0xffffffff) >>> 0).toRadixString(16).padLeft(8, '0');
  }

  static Point _point(Object? value, int w, int h) {
    if (value is! List || value.length != 2)
      throw const FormatException('Invalid point.');
    return (x: _unfixed(value[0], 0, w), y: _unfixed(value[1], 0, h));
  }

  static int _fixed(double value, num min, num max) {
    if (!value.isFinite || value < min || value > max) {
      throw const FormatException('Invalid drawing number.');
    }
    return (value * _precision).round();
  }

  static double _unfixed(Object? value, num min, num max) =>
      _int(value, (min * _precision).round(), (max * _precision).round()) /
      _precision;

  static int _int(Object? value, int min, int max) {
    if (value is! int || value < min || value > max)
      throw const FormatException('Invalid integer.');
    return value;
  }

  static String _id(Object? value) {
    if (value is! String || !RegExp(r'^[0-9a-f]{32}$').hasMatch(value)) {
      throw const FormatException('Invalid identifier.');
    }
    return value;
  }

  static String _name(Object? value) {
    if (value is! String ||
        value.trim().isEmpty ||
        value.length > 120 ||
        value.codeUnits.any((c) => c < 32 || c == 127)) {
      throw const FormatException('Enter a name of 1–120 characters.');
    }
    return value;
  }

  static DateTime _timestamp(Object? value) {
    if (value is! String) throw const FormatException('Invalid timestamp.');
    final parsed = DateTime.tryParse(value);
    if (parsed == null || !parsed.isUtc || parsed.toIso8601String() != value) {
      throw const FormatException('Invalid timestamp.');
    }
    return parsed;
  }
}
