import 'package:accessibility_fixture/main.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  variantTests();
  testWidgets('fixture publishes both identifiers without native state', (
    tester,
  ) async {
    final records = <Map<Object?, Object?>>[];
    const channel = MethodChannel('drawbuddy/repro');
    final messenger = tester.binding.defaultBinaryMessenger;
    messenger.setMockMethodCallHandler(channel, (call) async {
      records.add(Map<Object?, Object?>.from(call.arguments as Map));
      return null;
    });
    addTearDown(() => messenger.setMockMethodCallHandler(channel, null));
    await tester.pumpWidget(const MaterialApp(home: Probe()));
    expect(find.bySemanticsIdentifier('repro.button'), findsOneWidget);
    expect(find.bySemanticsIdentifier('repro.canvas'), findsOneWidget);
    expect(records.single['stage'], 'initial:after-frame');
    expect(records.single['dartButton'], true);
    expect(records.single['dartCanvas'], true);
  });
}

void variantTests() {
  testWidgets(
    'route requires entering the editor and then exposes both controls',
    (tester) async {
      final records = <Map<Object?, Object?>>[];
      const channel = MethodChannel('drawbuddy/repro');
      final messenger = tester.binding.defaultBinaryMessenger;
      messenger.setMockMethodCallHandler(channel, (call) async {
        records.add(Map<Object?, Object?>.from(call.arguments as Map));
        return null;
      });
      addTearDown(() => messenger.setMockMethodCallHandler(channel, null));
      final handle = tester.ensureSemantics();
      addTearDown(handle.dispose);
      await tester.pumpWidget(const Fixture(variant: 'route'));
      expect(find.bySemanticsIdentifier('repro.canvas'), findsNothing);
      await tester.tap(find.text('Open fixture editor'));
      await tester.pumpAndSettle();
      expect(find.bySemanticsIdentifier('repro.button'), findsOneWidget);
      expect(find.bySemanticsIdentifier('repro.canvas'), findsOneWidget);
      final ready = records.singleWhere(
        (record) => record['stage'] == 'route:after-transition',
      );
      expect(ready['dartButton'], true);
      expect(ready['dartCanvas'], true);
    },
  );

  testWidgets(
    'paint variant retains semantics and changes the actual painter',
    (tester) async {
      await tester.pumpWidget(const Fixture(variant: 'paint'));
      final surface = find.byWidgetPredicate(
        (widget) => widget is CustomPaint && widget.painter is SurfacePainter,
      );
      expect(surface, findsOneWidget);
      expect(find.bySemanticsIdentifier('repro.canvas'), findsOneWidget);
      await tester.tap(find.text('Flutter control'));
      await tester.pump();
      expect(
        (tester.widget<CustomPaint>(surface).painter as SurfacePainter).presses,
        1,
      );
    },
  );
}
