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
  testWidgets('isolated acceptance retains semantics across platform toggles', (
    tester,
  ) async {
    final dispatcher = tester.binding.platformDispatcher;
    addTearDown(dispatcher.clearSemanticsEnabledTestValue);
    dispatcher.semanticsEnabledTestValue = false;
    expect(tester.binding.semanticsEnabled, isFalse);
    final probe = <Map<String, Object>>[];
    await tester.pumpWidget(
      NativeAcceptanceSemantics(
        report: (record) async => probe.add(record),
        child: const DrawBuddy(),
      ),
    );
    expect(probe.first['stage'], 'retained');
    expect(tester.binding.semanticsEnabled, isTrue);
    for (var cycle = 0; cycle < 2; cycle++) {
      dispatcher.semanticsEnabledTestValue = true;
      dispatcher.semanticsEnabledTestValue = false;
      await tester.pump();
      expect(tester.binding.semanticsEnabled, isTrue);
      expect(
        find.bySemanticsIdentifier('home.free-drawing-studio'),
        findsOneWidget,
      );
    }
    final lifecycle = tester.binding;
    addTearDown(
      () => lifecycle.handleAppLifecycleStateChanged(AppLifecycleState.resumed),
    );
    lifecycle.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    lifecycle.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    expect(probe.last['stage'], 'resumed:before-frame');
    await tester.pump();
    expect(probe.last['stage'], 'resumed:before-frame');
    // An idle test binding does not draw a frame just because pump is called.
    // Supply one from the harness to exercise the observer, not the app.
    lifecycle.scheduleFrame();
    await tester.pump();
    expect(probe.last['stage'], 'resumed:after-frame');
    expect(probe.last['home'], isTrue);
    expect(probe.last['semanticsEnabled'], isTrue);
    if (const bool.fromEnvironment('DRAW_BUDDY_N15_LOOKUP')) {
      expect(probe.last['lifecycle'], 'resumed');
      expect(probe.last['generation'], probe.last['resumeFrameGeneration']);
      expect(probe.last['identifiers'], contains('home.free-drawing-studio'));
      expect(probe.last['identifiers'], isNot(contains('studio.canvas')));
    }
    await tester.pumpWidget(const SizedBox.shrink());
    expect(tester.binding.semanticsEnabled, isFalse);
    final observations = probe.length;
    lifecycle.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
    lifecycle.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
    lifecycle.scheduleFrame();
    await tester.pump();
    expect(probe.length, observations);
  }, semanticsEnabled: false);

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
      final blank = DrawingDocument.blank();
      final original = Stroke(
        points: [(x: 10.0, y: 20.0)],
        argb: 0xff23312e,
        width: 18,
      );
      final initialLayer = blank.layers.single.copyWith(strokes: [original]);
      final controller = StudioController(
        document: blank.withLayers([initialLayer]),
      );
      await tester.pumpWidget(
        MaterialApp(home: Studio(controller: controller)),
      );
      final surface = find.byKey(const ValueKey('drawing-surface'));
      final center = tester.getCenter(surface);
      final bounds = tester.getSize(surface);
      final fitX = bounds.width / blank.width;
      final fitY = bounds.height / blank.height;
      final baseScale = fitX < fitY ? fitX : fitY;
      final first = await tester.startGesture(center - const Offset(20, 0));
      await first.moveBy(const Offset(4, 0));
      final second = await tester.startGesture(center + const Offset(20, 0));
      await second.moveBy(const Offset(30, 0));
      // Translate both contacts by the same amount, then keep one down.
      await first.moveBy(const Offset(0, 12));
      await second.moveBy(const Offset(0, 12));
      await second.up();
      await first.moveBy(const Offset(8, 8));
      await tester.pump();
      expect(controller.history.document.layers.single.strokes, [original]);
      await first.up();
      await tester.pump();
      expect(controller.history.document.layers.single.strokes, [original]);
      expect(controller.history.canUndo, isFalse);
      final stroke = await tester.startGesture(center);
      await stroke.moveBy(const Offset(10, 10));
      await stroke.up();
      await tester.pump();
      final layer = controller.history.document.layers.single;
      expect(layer.strokes, hasLength(2));
      expect(layer.strokes.first, original);
      expect(layer.id, initialLayer.id);
      expect(layer.visible, initialLayer.visible);
      expect(layer.opacity, initialLayer.opacity);
      final transformedScale = baseScale * 66 / 36;
      expect(
        layer.strokes.last.points.first.x,
        closeTo(
          blank.width / 2 + 2 / baseScale - 17 / transformedScale,
          1 / transformedScale,
        ),
      );
      expect(
        layer.strokes.last.points.first.y,
        closeTo(blank.height / 2 - 12 / transformedScale, 1 / transformedScale),
      );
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
