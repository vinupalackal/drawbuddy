import 'dart:ui' as ui;

import 'package:draw_buddy/studio_brush_slider.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:flutter_test/flutter_test.dart';

void main() {
  const identifier = 'studio.brush-width';
  final control = find.byKey(const ValueKey(identifier));

  testWidgets(
    'iOS brush slider keeps range, semantics actions, focus, keys and drag',
    (tester) async {
      var value = 18.0;
      var enabled = true;
      late StateSetter update;
      await tester.pumpWidget(
        MaterialApp(
          home: Scaffold(
            body: Center(
              child: SizedBox(
                width: 155,
                child: StatefulBuilder(
                  builder: (_, setState) {
                    update = setState;
                    return StudioBrushSlider(
                      identifier: identifier,
                      label: 'Brush width',
                      value: value,
                      min: 2,
                      max: 100,
                      format: (v) => 'Brush width ${v.round()}',
                      onChanged: enabled
                          ? (next) => setState(() => value = next)
                          : null,
                    );
                  },
                ),
              ),
            ),
          ),
        ),
      );
      expect(tester.binding.semanticsEnabled, isTrue);
      final accessible = find.bySemanticsIdentifier(identifier);
      final original = tester.getSemantics(accessible).getSemanticsData();
      expect(original.label, 'Brush width');
      expect(original.value, 'Brush width 18');
      expect(original.minValue, 'Brush width 2');
      expect(original.maxValue, 'Brush width 100');
      Future<void> act(ui.SemanticsAction action) async {
        final node = tester.getSemantics(accessible);
        node.owner!.performAction(node.id, action);
        await tester.pumpAndSettle();
      }

      await act(ui.SemanticsAction.increase);
      expect(value, closeTo(27.8, .0001));
      await act(ui.SemanticsAction.decrease);
      expect(value, closeTo(18, .0001));
      await act(ui.SemanticsAction.focus);
      expect(tester.widget<Slider>(control).focusNode!.hasFocus, isTrue);
      final beforeKey = value;
      await tester.sendKeyEvent(LogicalKeyboardKey.arrowRight);
      await tester.pumpAndSettle();
      expect(value, greaterThan(beforeKey));
      final beforeDrag = value;
      await tester.drag(control, const Offset(35, 0));
      await tester.pumpAndSettle();
      expect(value, isNot(beforeDrag));
      update(() => value = 99);
      await tester.pumpAndSettle();
      await act(ui.SemanticsAction.increase);
      expect(value, 100);
      update(() => value = 3);
      await tester.pumpAndSettle();
      await act(ui.SemanticsAction.decrease);
      expect(value, 2);
      update(() => enabled = false);
      await tester.pumpAndSettle();
      final disabled = tester.getSemantics(accessible).getSemanticsData();
      expect(disabled.hasAction(ui.SemanticsAction.increase), isFalse);
      expect(disabled.hasAction(ui.SemanticsAction.decrease), isFalse);
      expect(tester.widget<Slider>(control).onChanged, isNull);
    },
    variant: TargetPlatformVariant.only(TargetPlatform.iOS),
  );

  testWidgets('non-iOS retains the Material Slider semantics implementation', (
    tester,
  ) async {
    await tester.pumpWidget(
      MaterialApp(
        home: Scaffold(
          body: StudioBrushSlider(
            identifier: identifier,
            label: 'Brush width',
            value: 18,
            min: 2,
            max: 100,
            format: (v) => 'Brush width ${v.round()}',
            onChanged: (_) {},
          ),
        ),
      ),
    );
    expect(control, findsOneWidget);
    expect(tester.binding.semanticsEnabled, isTrue);
    final accessible = find.bySemanticsIdentifier(identifier);
    expect(accessible, findsNothing);
    expect(
      tester.widget<Slider>(control).semanticFormatterCallback!(18),
      'Brush width 18',
    );
  }, variant: TargetPlatformVariant.only(TargetPlatform.android));
}
