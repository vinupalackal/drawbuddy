import 'package:draw_buddy/studio.dart';
import 'package:flutter/foundation.dart';
import 'package:draw_buddy/main.dart';
import 'package:draw_domain/draw_domain.dart';
import 'package:drawing_engine/drawing_engine.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';

Future<void> withIOS(Future<void> Function() test) async {
  final previous = debugDefaultTargetPlatformOverride;
  debugDefaultTargetPlatformOverride = TargetPlatform.iOS;
  try {
    await test();
  } finally {
    debugDefaultTargetPlatformOverride = previous;
  }
}

void main() {
  testWidgets('guest draws, navigates home, and keeps the session drawing', (
    tester,
  ) async {
    await tester.pumpWidget(const DrawBuddy());
    Future<void> openStudio() async {
      await tester.tap(find.text('Free Drawing Studio'));
      await tester.pumpAndSettle();
    }

    final undo = find.byWidgetPredicate(
      (widget) => widget is IconButton && widget.tooltip == 'Undo',
    );
    final redo = find.byWidgetPredicate(
      (widget) => widget is IconButton && widget.tooltip == 'Redo',
    );

    await openStudio();
    final surface = find.byKey(const ValueKey('drawing-surface'));
    final center = tester.getCenter(surface);
    final gesture = await tester.startGesture(center);
    await gesture.moveBy(const Offset(20, 15));
    await gesture.up();
    await tester.pumpAndSettle();
    expect(tester.widget<IconButton>(undo).onPressed, isNotNull);
    await tester.pageBack();
    await tester.pumpAndSettle();
    await openStudio();
    expect(tester.widget<IconButton>(undo).onPressed, isNotNull);
    await tester.tap(undo);
    await tester.pumpAndSettle();
    expect(tester.widget<IconButton>(undo).onPressed, isNull);
    expect(tester.widget<IconButton>(redo).onPressed, isNotNull);
  });

  testWidgets('theme radio choices change the effective appearance', (
    tester,
  ) async {
    await tester.pumpWidget(const DrawBuddy());
    await tester.tap(find.byTooltip('Settings'));
    await tester.pumpAndSettle();
    for (final (label, brightness) in [
      ('Dark theme', Brightness.dark),
      ('Light theme', Brightness.light),
    ]) {
      final choice = find.text(label);
      await tester.tap(choice);
      await tester.pumpAndSettle();
      expect(Theme.of(tester.element(choice)).brightness, brightness);
    }
    expect(find.text('Current appearance: light'), findsOneWidget);
    await tester.tap(find.text('System theme'));
    await tester.pumpAndSettle();
    expect(
      Theme.of(tester.element(find.text('System theme'))).brightness,
      tester.platformDispatcher.platformBrightness,
    );
  });

  testWidgets('two-finger viewport changes discard temporary ink', (
    tester,
  ) async {
    await withIOS(() async {
      final controller = StudioController();
      await tester.pumpWidget(
        MaterialApp(home: Studio(controller: controller)),
      );
      final center = tester.getCenter(
        find.byKey(const ValueKey('drawing-surface')),
      );
      final first = await tester.startGesture(center - const Offset(20, 0));
      await first.moveBy(const Offset(4, 0));
      final second = await tester.startGesture(center + const Offset(20, 0));
      await second.moveBy(const Offset(30, 0));
      await second.up();
      await first.up();
      await tester.pump();
      expect(controller.history.document.layers.single.strokes, isEmpty);
      expect(controller.history.canUndo, isFalse);
      final stroke = await tester.startGesture(center);
      await stroke.moveBy(const Offset(10, 10));
      await stroke.up();
      await tester.pump();
      expect(controller.history.document.layers.single.strokes, hasLength(1));
    });
  });

  testWidgets(
    'native metrics changes and pointer cancellation discard only unfinished ink',
    (tester) async {
      await withIOS(() async {
        tester.view.devicePixelRatio = 3;
        tester.view.physicalSize = const Size(2400, 1800);
        try {
          final controller = StudioController();
          await tester.pumpWidget(
            MaterialApp(home: Studio(controller: controller)),
          );
          final surface = find.byKey(const ValueKey('drawing-surface'));
          final committed = await tester.startGesture(
            tester.getCenter(surface),
          );
          await committed.moveBy(const Offset(8, 10));
          await committed.up();

          final rotating = await tester.startGesture(tester.getCenter(surface));
          await rotating.moveBy(const Offset(12, 12));
          tester.view.physicalSize = const Size(600, 800);
          await tester.pump();
          await rotating.up();
          expect(tester.takeException(), isNull);
          expect(tester.getSize(surface).height, greaterThan(48));
          expect(
            controller.history.document.layers.single.strokes,
            hasLength(1),
          );

          final cancelled = await tester.startGesture(
            tester.getCenter(surface),
          );
          await cancelled.moveBy(const Offset(12, 12));
          await cancelled.cancel();
          expect(
            controller.history.document.layers.single.strokes,
            hasLength(1),
          );

          final next = await tester.startGesture(tester.getCenter(surface));
          await next.moveBy(const Offset(10, 10));
          await next.up();
          expect(
            controller.history.document.layers.single.strokes,
            hasLength(2),
          );
        } finally {
          tester.view.resetPhysicalSize();
          tester.view.resetDevicePixelRatio();
        }
      });
    },
  );

  testWidgets('native phone layouts reserve canvas and keep tools reachable', (
    tester,
  ) async {
    await withIOS(() async {
      tester.view.devicePixelRatio = 3;
      try {
        // Representative safe-area profiles. Actual simulator metrics are captured separately.
        for (final (size, padding) in [
          (const Size(1206, 2622), const FakeViewPadding()),
          (
            const Size(1206, 2622),
            const FakeViewPadding(top: 180, bottom: 102),
          ),
          (
            const Size(2622, 1206),
            const FakeViewPadding(left: 180, right: 180, bottom: 63),
          ),
        ]) {
          tester.view.physicalSize = size;
          tester.view.padding = padding;
          tester.view.viewPadding = padding;
          await tester.pumpWidget(
            MaterialApp(home: Studio(controller: StudioController())),
          );
          await tester.pumpAndSettle();
          final drawing = find.byKey(const ValueKey('drawing-surface'));
          final canvas = tester.getSize(drawing);
          expect(canvas.width, greaterThan(160));
          expect(canvas.height, greaterThan(80));
          for (final name in [
            'Brush',
            'Eraser',
            'Layers',
            'Zoom in',
            'Zoom out',
            'Reset view',
          ]) {
            final tool = switch (name) {
              'Brush' => find.byKey(const ValueKey('studio.brush')),
              'Eraser' => find.byKey(const ValueKey('studio.eraser')),
              _ => find.widgetWithText(TextButton, name),
            };
            await tester.ensureVisible(tool);
            await tester.pumpAndSettle();
            expect(tool.hitTestable(), findsOneWidget);
          }
          for (final key in ['studio.eraser', 'studio.brush']) {
            final chip = find.byKey(ValueKey(key));
            await tester.ensureVisible(chip);
            await tester.pumpAndSettle();
            expect(chip.hitTestable(), findsOneWidget);
            await tester.tap(chip);
            await tester.pumpAndSettle();
            expect(tester.widget<ChoiceChip>(chip).selected, isTrue);
          }
          expect(tester.takeException(), isNull);
        }
      } finally {
        tester.view.resetPhysicalSize();
        tester.view.resetDevicePixelRatio();
        tester.view.resetPadding();
        tester.view.resetViewPadding();
      }
    });
  });

  test('domain inverse transform and history are deterministic', () {
    expect(toDocument((x: 14, y: 28), (x: 4, y: 8), 2), (x: 5.0, y: 10.0));
    final blank = DrawingDocument.blank();
    final next = blank.withLayers([DrawingLayer(name: 'Ink')]);
    final history = DrawingHistory(blank)..edit(next);
    history.undo();
    expect(history.document, same(blank));
    history.redo();
    expect(history.document, same(next));
    history.undo();
    history.edit(blank.withLayers([DrawingLayer(name: 'Replacement')]));
    expect(history.canRedo, isFalse);
  });
}
