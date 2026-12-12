import 'dart:convert';
import 'dart:io';
import 'dart:math' as math;
import 'dart:ui' as ui;

import 'package:draw_buddy/drawing_render.dart';
import 'package:draw_buddy/main.dart' as app;
import 'package:draw_buddy/project_platform.dart';
import 'package:draw_buddy/studio.dart';
import 'package:draw_domain/draw_domain.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';

const scenario = String.fromEnvironment('NATIVE_ACCEPTANCE_SCENARIO');
final canvas = find.byKey(const ValueKey('drawing-surface'));
final studio = find.byKey(const ValueKey('home.free-drawing-studio'));
final projects = find.byKey(const ValueKey('home.my-projects'));

void main() {
  final binding = IntegrationTestWidgetsFlutterBinding.ensureInitialized();
  testWidgets('isolated native $scenario', (tester) async {
    const expectedId = String.fromEnvironment('NATIVE_ACCEPTANCE_APP_ID');
    expect(
      expectedId,
      matches(RegExp(r'^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$')),
    );
    const native = MethodChannel('app.drawbuddy/local-projects');
    expect(
      await native.invokeMethod<String>('applicationId'),
      expectedId,
      reason: 'Verify OS test identity before any app interactions',
    );
    final repo = createProjectRepository()!;
    final previous = (await repo.list()).value!.map((row) => row.id).toSet();
    if (scenario == 'N08') {
      await SystemChrome.setPreferredOrientations([
        DeviceOrientation.portraitUp,
      ]);
      addTearDown(() => SystemChrome.setPreferredOrientations([]));
    }
    app.main();
    await tester.pumpAndSettle();
    expect(studio, findsOneWidget);

    Future<void> tap(Finder finder) async {
      await tester.ensureVisible(finder);
      await tester.pumpAndSettle();
      await tester.tap(finder);
      await tester.pumpAndSettle();
    }

    Future<void> draw({Offset shift = Offset.zero}) async {
      final bounds = tester.getRect(canvas);
      final usable = math.min(bounds.width, bounds.height);
      expect(usable, greaterThan(0));
      final start = bounds.center + shift;
      final end = start + Offset(usable / 8, usable / 12);
      expect(bounds.contains(start) && bounds.contains(end), isTrue);
      final finger = await tester.startGesture(
        start,
        kind: ui.PointerDeviceKind.touch,
      );
      await finger.moveTo(end);
      await finger.up();
      await tester.pumpAndSettle();
    }

    StudioController controller() =>
        tester.widget<Studio>(find.byType(Studio)).controller;
    DrawingDocument drawing() => controller().history.document;
    int ink() => drawing().layers.fold(
      0,
      (count, layer) => count + layer.strokes.length,
    );
    Future<int> alphaAt(Point point, DrawingDocument document) async {
      final codec = await ui.instantiateImageCodec(
        await renderDrawingPng(document),
      );
      try {
        final image = (await codec.getNextFrame()).image;
        try {
          final rgba = (await image.toByteData(
            format: ui.ImageByteFormat.rawRgba,
          ))!;
          return rgba.getUint8(
            (point.y.round() * image.width + point.x.round()) * 4 + 3,
          );
        } finally {
          image.dispose();
        }
      } finally {
        codec.dispose();
      }
    }

    final details = <String, Object?>{};
    if (scenario == 'N01') {
      await tap(projects);
      expect(find.text('New project'), findsOneWidget);
      await tap(find.byTooltip('Back'));
      expect(studio, findsOneWidget);
      await tap(find.byKey(const ValueKey('home.learn-to-draw')));
      expect(find.text('Draw a kite'), findsOneWidget);
      await tap(find.byTooltip('Back'));
    } else {
      await tap(studio);
      expect(canvas, findsOneWidget);
      final project = controller().project!;
      expect(previous, isNot(contains(project.id)));
      details['projectId'] = project.id;
      switch (scenario) {
        case 'N02':
          expect(tester.getSize(canvas).isEmpty, isFalse);
          expect(find.byKey(const ValueKey('studio.brush')), findsOneWidget);
        case 'N03':
          await draw();
          final stroke = drawing().layers.single.strokes.single;
          expect(stroke.points.first.x, closeTo(drawing().width / 2, 1));
          expect(stroke.points.first.y, closeTo(drawing().height / 2, 1));
          expect(await alphaAt(stroke.points.first, drawing()), greaterThan(0));
          await tap(find.byKey(const ValueKey('studio.eraser')));
          await draw();
          expect(drawing().layers.single.strokes.last.erase, isTrue);
          expect(await alphaAt(stroke.points.first, drawing()), 0);
        case 'N04':
          await tap(find.text('Charcoal'));
          await tap(find.text('Teal').last);
          final width = find.byKey(const ValueKey('studio.brush-width'));
          await tester.ensureVisible(width);
          await tester.pumpAndSettle();
          final widthRect = tester.getRect(width);
          await tester.tapAt(widthRect.center);
          await tester.pumpAndSettle();
          final selectedWidth = tester.widget<Slider>(width).value;
          await draw();
          final stroke = drawing().layers.single.strokes.single;
          expect(selectedWidth, isNot(18));
          expect(stroke.width, selectedWidth);
          expect(stroke.argb, 0xff287364);
        case 'N05':
          await draw();
          final first = drawing().layers.single.strokes.single.id;
          await tap(find.byKey(const ValueKey('studio.undo')));
          expect(ink(), 0);
          await tap(find.byKey(const ValueKey('studio.redo')));
          expect(drawing().layers.single.strokes.single.id, first);
        case 'N06':
          await draw();
          final first = drawing().layers.single;
          await tap(find.text('Layers'));
          await tap(find.text('Add layer'));
          final second = drawing().layers.last.id;
          await tap(find.byTooltip('Hide Layer 1'));
          expect(drawing().layers.first.visible, isFalse);
          expect(await alphaAt(first.strokes.first.points.first, drawing()), 0);
          await tap(find.text('Layer 2'));
          await tap(find.text('Move back'));
          expect(drawing().layers.first.id, second);
          final opacity = find.descendant(
            of: find.byType(BottomSheet),
            matching: find.byType(Slider),
          );
          await tester.ensureVisible(opacity);
          await tester.pumpAndSettle();
          await tester.tapAt(tester.getCenter(opacity));
          await tester.pumpAndSettle();
          expect(drawing().layers.first.opacity, closeTo(.5, .15));
          await tester.tapAt(const Offset(10, 10));
          await tester.pumpAndSettle();
        case 'N08' || 'N10':
          final context = tester.element(canvas);
          if (scenario == 'N08') {
            final deadline = DateTime.now().add(const Duration(seconds: 8));
            while (MediaQuery.orientationOf(context) != Orientation.portrait &&
                DateTime.now().isBefore(deadline)) {
              await tester.pump(const Duration(milliseconds: 100));
              await Future<void>.delayed(const Duration(milliseconds: 100));
            }
          }
          final view = MediaQuery.of(context);
          final bounds = tester.getRect(canvas);
          try {
            if (Platform.isAndroid) {
              await binding.convertFlutterSurfaceToImage();
              await tester.pumpAndSettle();
            }
            final image = await binding.takeScreenshot('acceptance-$scenario');
            if (image.length > 1024 * 1024) {
              throw StateError('Layout screenshot exceeds the evidence limit');
            }
            // Flutter may uninstall the test app before the host can read its container.
            final encoded = base64Encode(image);
            const chunkSize = 512;
            final total = (encoded.length + chunkSize - 1) ~/ chunkSize;
            for (var index = 0; index < total; index++) {
              final start = index * chunkSize;
              final end = math.min(start + chunkSize, encoded.length);
              debugPrintSynchronously(
                'NATIVE_ACCEPTANCE_PNG $expectedId $scenario $index/$total ${encoded.substring(start, end)}',
              );
            }
          } catch (error) {
            details['screenshotError'] = error.toString();
            debugPrint('NATIVE_ACCEPTANCE_SCREENSHOT_ERROR $error');
          }

          debugPrint(
            'NATIVE_ACCEPTANCE_VIEWPORT orientation=${view.orientation.name} '
            'size=${view.size} dpr=${view.devicePixelRatio} safeArea=${view.padding} canvas=$bounds',
          );
          if (scenario == 'N08' && view.orientation != Orientation.portrait) {
            debugPrint(
              'NATIVE_ACCEPTANCE_PREREQUISITE portrait not reached after OS request',
            );
          }
          if (scenario == 'N08') expect(view.orientation, Orientation.portrait);
          debugPrint('NATIVE_ACCEPTANCE_INTERACTION layout assertions started');
          expect(bounds.isEmpty, isFalse);
          expect(bounds.left, greaterThanOrEqualTo(view.padding.left));
          expect(
            bounds.right,
            lessThanOrEqualTo(view.size.width - view.padding.right),
          );
          expect(
            bounds.bottom,
            lessThanOrEqualTo(view.size.height - view.padding.bottom),
          );
          final brush = find.byKey(const ValueKey('studio.brush'));
          final eraser = find.byKey(const ValueKey('studio.eraser'));
          final controls = {
            'Brush': brush,
            'Eraser': eraser,
            for (final label in ['Layers', 'Zoom in', 'Zoom out', 'Reset view'])
              label: find.widgetWithText(TextButton, label),
          };
          for (final entry in controls.entries) {
            await tester.ensureVisible(entry.value);
            await tester.pumpAndSettle();
            debugPrint(
              'NATIVE_ACCEPTANCE_TOOL ${entry.key} bounds=${tester.getRect(entry.value)}',
            );
            expect(
              entry.value.hitTestable(),
              findsOneWidget,
              reason: entry.key,
            );
          }
          await tap(eraser);
          expect(tester.widget<ChoiceChip>(eraser).selected, isTrue);
          await tap(brush);
          expect(tester.widget<ChoiceChip>(brush).selected, isTrue);
          expect(tester.takeException(), isNull);
          details.addAll({
            'logicalSize': [view.size.width, view.size.height],
            'dpr': view.devicePixelRatio,
            'textScale': view.textScaler.scale(1),
            'safeArea': [
              view.padding.left,
              view.padding.top,
              view.padding.right,
              view.padding.bottom,
            ],
            'canvas': [bounds.left, bounds.top, bounds.width, bounds.height],
          });
        case 'N12':
          await draw();
          final before = drawing();
          await tap(find.widgetWithText(TextButton, 'Zoom in'));
          expect(
            drawing(),
            same(before),
            reason: 'Viewport zoom preserves committed ink',
          );
          await tap(find.widgetWithText(TextButton, 'Reset view'));
          expect(
            drawing(),
            same(before),
            reason: 'Reset preserves committed ink',
          );
          final finger = await tester.startGesture(tester.getCenter(canvas));
          await finger.moveBy(const Offset(8, 8));
          await finger.cancel();
          await tester.pumpAndSettle();
          expect(drawing(), same(before));
          await draw();
          expect(ink(), 2);
        case 'N13' || 'N14':
          await draw();
          final save = controller().autosave!;
          await save.flush();
          expect(save.state.name, 'saved');
          final committed = (await repo.open(project.id)).value!.project;
          expect(committed.revision, greaterThan(project.revision));
          final snapshot = ProjectCodec.encode(committed);
          details['revision'] = committed.revision;
          details['snapshot'] = snapshot;
          if (scenario == 'N14') {
            await tap(find.byTooltip('Back'));
            await tap(projects);
            await tap(find.byKey(ValueKey('project.${project.id}')));
            expect(ProjectCodec.encode(controller().project!), snapshot);
          }
        default:
          fail('Unsupported integration scenario $scenario');
      }
      details['strokeCount'] = ink();
    }
    expect(tester.takeException(), isNull);
    debugPrint(
      'NATIVE_ACCEPTANCE ${jsonEncode({'scenario': scenario, 'completed': true, 'applicationId': expectedId, ...details})}',
      wrapWidth: null,
    );
  });
}
