import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter/material.dart';
import 'package:platform_adapters/platform_adapters.dart';

import 'projects.dart';
import 'project_platform.dart';

enum ActivityKind { learn, color, trace, paper }

final class Activity {
  const Activity(this.id, this.kind, this.title, this.instructions);

  /// IDs include the content version and remain resolvable across releases.
  final String id;
  final ActivityKind kind;
  final String title;
  final List<String> instructions;
}

/// Original procedural illustrations authored in this repository.
const activities = [
  Activity('kite-lesson-v1', ActivityKind.learn, 'Draw a kite', [
    'Join the four corners to make a kite shape.',
    'Draw two lines across the kite to make its frame.',
    'Add a tail starting at the bottom corner.',
  ]),
  Activity('flower-color-v1', ActivityKind.color, 'Color a flower', [
    'Pick a brush and color the petals. Try a different color in the center.',
  ]),
  Activity('shape-trace-v1', ActivityKind.trace, 'Trace three shapes', [
    'Follow the circle, then trace the triangle and the square.',
  ]),
  Activity('kite-paper-v1', ActivityKind.paper, 'Kite drawing worksheet', [
    'Use a pencil to copy the outline. Add the frame and tail, then color it in.',
  ]),
];

Activity? findActivity(String? id) {
  for (final activity in activities) {
    if (activity.id == id) return activity;
  }
  return null;
}

void paintActivityGuide(
  Canvas canvas,
  Activity activity,
  Rect border, {
  int step = 0,
  double opacity = .65,
}) {
  canvas.save();
  canvas.translate(border.left, border.top);
  canvas.scale(border.width / 100, border.height / 100);
  final ink = Paint()
    ..color = const Color(0xff4d6971).withValues(alpha: opacity)
    ..style = PaintingStyle.stroke
    ..strokeWidth = .8
    ..strokeJoin = StrokeJoin.round;
  switch (activity.kind) {
    case ActivityKind.learn:
    case ActivityKind.paper:
      final frame = Path()
        ..moveTo(50, 18)
        ..lineTo(73, 42)
        ..lineTo(50, 72)
        ..lineTo(27, 42)
        ..close();
      if (step >= 1 || activity.kind == ActivityKind.paper) {
        frame.moveTo(27, 42);
        frame.lineTo(73, 42);
        frame.moveTo(50, 18);
        frame.lineTo(50, 72);
      }
      if (step >= 2 || activity.kind == ActivityKind.paper) {
        frame.moveTo(50, 72);
        frame.quadraticBezierTo(62, 76, 51, 81);
        frame.quadraticBezierTo(38, 89, 50, 94);
      }
      canvas.drawPath(frame, ink);
    case ActivityKind.color:
      for (final point in const [
        Offset(50, 32),
        Offset(68, 45),
        Offset(61, 66),
        Offset(39, 66),
        Offset(32, 45),
      ]) {
        canvas.drawCircle(point, 10, ink);
      }
      canvas.drawCircle(const Offset(50, 51), 12, ink);
    case ActivityKind.trace:
      canvas.drawCircle(const Offset(27, 47), 10, ink);
      canvas.drawPath(
        Path()
          ..moveTo(50, 36)
          ..lineTo(61, 57)
          ..lineTo(39, 57)
          ..close(),
        ink,
      );
      canvas.drawRect(const Rect.fromLTWH(67, 37, 20, 20), ink);
  }
  canvas.restore();
}

class ActivityLibrary extends StatelessWidget {
  const ActivityLibrary({
    required this.title,
    required this.repository,
    required this.backup,
    this.kind,
    super.key,
  });
  final String title;
  final ProjectRepository? repository;
  final ProjectBackupAccess? backup;
  final ActivityKind? kind;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(title)),
    body: SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          for (final activity in activities.where(
            (item) => kind == null || item.kind == kind,
          ))
            ListTile(
              title: Text(activity.title),
              subtitle: Text(activity.instructions.first),
              onTap: () => Navigator.of(context).push<void>(
                MaterialPageRoute(
                  builder: (_) => _ActivityPreview(
                    activity: activity,
                    repository: repository,
                    backup: backup,
                  ),
                ),
              ),
            ),
        ],
      ),
    ),
  );
}

class _ActivityPreview extends StatefulWidget {
  const _ActivityPreview({
    required this.activity,
    required this.repository,
    required this.backup,
  });
  final Activity activity;
  final ProjectRepository? repository;
  final ProjectBackupAccess? backup;

  @override
  State<_ActivityPreview> createState() => _ActivityPreviewState();
}

class _ActivityPreviewState extends State<_ActivityPreview> {
  bool starting = false;

  Future<void> _start() async {
    final repo = widget.repository;
    final backup = widget.backup;
    if (repo == null || starting) return;
    setState(() => starting = true);
    try {
      final result = await repo.create(
        widget.activity.title,
        contentId: widget.activity.id,
      );
      if (!mounted) return;
      if (result.succeeded) {
        await editProject(context, repo, backup, result.value!.id);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(result.message ?? 'Could not start this activity.'),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => starting = false);
    }
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: Text(widget.activity.title)),
    body: SafeArea(
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 540),
          child: ListView(
            padding: const EdgeInsets.all(16),
            children: [
              Text(widget.activity.instructions.first),
              AspectRatio(
                aspectRatio: 1,
                child: Semantics(
                  label: 'Reference illustration for ${widget.activity.title}',
                  child: CustomPaint(painter: _Guide(widget.activity)),
                ),
              ),
              if (widget.activity.kind == ActivityKind.paper &&
                  createImageDelivery() != null)
                FilledButton(
                  onPressed: () async {
                    try {
                      await createImageDelivery()!.download(
                        'draw-buddy-kite-worksheet.svg',
                        'image/svg+xml',
                        _kiteWorksheet,
                      );
                    } catch (_) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text('Could not send the worksheet.'),
                          ),
                        );
                      }
                    }
                  },
                  child: const Text('Download printable worksheet'),
                ),
              if (widget.activity.kind != ActivityKind.paper)
                FilledButton(
                  onPressed: widget.repository == null || starting
                      ? null
                      : _start,
                  child: const Text('Start practice'),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}

class _Guide extends CustomPainter {
  const _Guide(this.activity);
  final Activity activity;

  @override
  void paint(Canvas canvas, Size size) =>
      paintActivityGuide(canvas, activity, Offset.zero & size);

  @override
  bool shouldRepaint(covariant _Guide oldDelegate) =>
      activity != oldDelegate.activity;
}

final _kiteWorksheet = Uint8List.fromList(
  utf8.encode(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="150mm" height="150mm">'
    '<title>Draw Buddy kite worksheet</title><rect width="100" height="100" fill="white"/>'
    '<path fill="none" stroke="black" stroke-width=".8" d="M50 18 L73 42 50 72 27 42 Z M27 42 H73 M50 18 V72 M50 72 Q62 76 51 81 Q38 89 50 94"/>'
    '</svg>',
  ),
);
