import 'dart:convert';
import 'dart:ui' as ui;

import 'package:draw_buddy/main.dart';
import 'package:draw_buddy/studio_brush_slider.dart';
import 'package:flutter/cupertino.dart' show CupertinoSlider;
import 'package:flutter/material.dart';
import 'package:flutter/foundation.dart'
    show TargetPlatform, debugPrintSynchronously;
import 'package:flutter_test/flutter_test.dart';

import 'support/retained_semantics_graph.dart';

final class _ProbeBinding extends AutomatedTestWidgetsFlutterBinding {
  List<List<SemanticsDeltaNode>>? batches;

  @override
  ui.SemanticsUpdateBuilder createSemanticsUpdateBuilder() => batches == null
      ? super.createSemanticsUpdateBuilder()
      : _RecordingBuilder(batches!);
}

// Capture boundary arguments while forwarding the original SDK update.
final class _RecordingBuilder implements ui.SemanticsUpdateBuilder {
  _RecordingBuilder(this.batches);
  final List<List<SemanticsDeltaNode>> batches;
  final _delegate = ui.SemanticsUpdateBuilder();
  final _nodes = <SemanticsDeltaNode>[];

  @override
  ui.SemanticsUpdate build() {
    batches.add(List.of(_nodes));
    return _delegate.build();
  }

  @override
  dynamic noSuchMethod(Invocation invocation) {
    if (invocation.memberName == #updateNode) {
      final args = invocation.namedArguments;
      _nodes.add(
        SemanticsDeltaNode(
          args[#id] as int,
          traversal: List.of(args[#childrenInTraversalOrder] as List<int>),
          hitTest: List.of(args[#childrenInHitTestOrder] as List<int>),
          traversalParent: args[#traversalParent] as int?,
          identifier: args[#identifier] as String,
        ),
      );
      return Function.apply(_delegate.updateNode, const [], args);
    }
    if (invocation.memberName == #updateCustomAction) {
      return Function.apply(
        _delegate.updateCustomAction,
        const [],
        invocation.namedArguments,
      );
    }
    return super.noSuchMethod(invocation);
  }
}

class _SliderPage extends StatefulWidget {
  const _SliderPage(this.variant);
  final String variant;

  @override
  State<_SliderPage> createState() => _SliderPageState();
}

class _SliderPageState extends State<_SliderPage> {
  double value = .3;

  void change(double next) => setState(() => value = next.clamp(0, 1));

  @override
  Widget build(BuildContext context) {
    final brush = widget.variant.contains('brush-');
    final width = widget.variant.endsWith('width');
    if (brush) {
      final identifier = width ? 'studio.brush-width' : 'studio.brush-opacity';
      final min = width ? 2.0 : .1;
      final max = width ? 100.0 : 1.0;
      final label = width ? 'Brush width' : 'Brush opacity';
      final actual = min + (max - min) * value;
      String format(double v) => width
          ? 'Brush width ${v.round()}'
          : 'Brush opacity ${(v * 100).round()} percent';
      void update(double v) => change((v - min) / (max - min));
      return Scaffold(
        body: SizedBox(
          width: 155,
          child: widget.variant.startsWith('legacy')
              ? Slider(
                  value: actual,
                  min: min,
                  max: max,
                  semanticFormatterCallback: format,
                  onChanged: update,
                )
              : StudioBrushSlider(
                  identifier: identifier,
                  label: label,
                  value: actual,
                  min: min,
                  max: max,
                  format: format,
                  onChanged: update,
                ),
        ),
      );
    }
    final slider = Slider(value: value, onChanged: change);
    return Scaffold(
      body: widget.variant == 'explicit-slider'
          ? Semantics(
              identifier: 'probe.adjustable',
              slider: true,
              label: 'Brush width',
              value: '${(100 * value).round()} percent',
              onIncrease: value < 1 ? () => change(value + .05) : null,
              onDecrease: value > 0 ? () => change(value - .05) : null,
              minValue: '0 percent',
              maxValue: '100 percent',
              increasedValue:
                  '${(100 * (value + .05).clamp(0, 1)).round()} percent',
              decreasedValue:
                  '${(100 * (value - .05).clamp(0, 1)).round()} percent',
              child: ExcludeSemantics(
                child: CupertinoSlider(value: value, onChanged: change),
              ),
            )
          : slider,
    );
  }
}

Future<void> _record(
  _ProbeBinding binding,
  WidgetTester tester,
  Future<void> Function(List<List<SemanticsDeltaNode>>) test,
) async {
  final previous = binding.batches;
  final batches = <List<SemanticsDeltaNode>>[];
  final semantics = tester.ensureSemantics();
  binding.batches = batches;
  try {
    await test(batches);
  } finally {
    binding.batches = previous;
    semantics.dispose();
  }
}

void main() {
  final binding = _ProbeBinding();

  testWidgets('recorder and semantics handle unwind when the test body fails', (
    tester,
  ) async {
    final original = binding.batches;
    final handles = binding.debugOutstandingSemanticsHandles;
    final failure = StateError('simulated assertion failure');
    await expectLater(
      _record(binding, tester, (batches) async {
        expect(binding.batches, same(batches));
        throw failure;
      }),
      throwsA(same(failure)),
    );
    expect(binding.batches, same(original));
    expect(binding.debugOutstandingSemanticsHandles, handles);
  }, semanticsEnabled: false);

  for (final variant in [
    'studio',
    'upstream-shape',
    'explicit-slider',
    'legacy-brush-width',
    'legacy-brush-opacity',
    'corrected-brush-width',
    'corrected-brush-opacity',
  ]) {
    testWidgets(
      'capture incremental semantics for $variant',
      (tester) async {
        await _record(binding, tester, (batches) async {
          final studio = variant == 'studio';
          await tester.pumpWidget(
            studio
                ? const DrawBuddy()
                : MaterialApp(
                    home: Builder(
                      builder: (context) {
                        return Scaffold(
                          body: TextButton(
                            onPressed: () => Navigator.of(context).push<void>(
                              MaterialPageRoute(
                                builder: (_) => _SliderPage(variant),
                              ),
                            ),
                            child: const Text('Open probe'),
                          ),
                        );
                      },
                    ),
                  ),
          );
          await tester.tap(
            find.text(studio ? 'Free Drawing Studio' : 'Open probe'),
          );
          // Keep initial transition frames in the sample.
          await tester.pump();
          await tester.pumpAndSettle();
          final slider = studio
              ? find.byKey(const ValueKey('studio.brush-width'))
              : find.byType(
                  variant == 'explicit-slider' ? CupertinoSlider : Slider,
                );
          expect(slider, findsOneWidget);
          final controls = [
            slider,
            if (studio) find.byKey(const ValueKey('studio.brush-opacity')),
          ];
          for (final control in controls) {
            expect(control, findsOneWidget);
            await tester.ensureVisible(control);
            final gesture = await tester.startGesture(
              tester.getCenter(control),
            );
            await gesture.moveBy(const Offset(15, 0));
            await tester.pump();
            await gesture.up();
            await tester.pumpAndSettle();
          }
          if (variant == 'explicit-slider') {
            final data = tester
                .getSemantics(find.bySemanticsIdentifier('probe.adjustable'))
                .getSemanticsData();
            expect(data.label, 'Brush width');
            expect(data.hasAction(ui.SemanticsAction.increase), isTrue);
            expect(data.hasAction(ui.SemanticsAction.decrease), isTrue);
          }
          if (studio) {
            expect(find.bySemanticsIdentifier('studio.canvas'), findsOneWidget);
          }
          // Widget-level ordering only. This does not emulate native scene activation.
          binding.handleAppLifecycleStateChanged(AppLifecycleState.inactive);
          binding.handleAppLifecycleStateChanged(AppLifecycleState.paused);
          binding.handleAppLifecycleStateChanged(AppLifecycleState.resumed);
          await tester.pumpAndSettle();
          final graph = RetainedSemanticsGraph();
          expect(
            batches.any((batch) => batch.any((node) => node.id == 0)),
            isTrue,
          );
          var unknown = 0;
          var orphan = 0;
          for (var i = 0; i < batches.length; i++) {
            final result = graph.apply(batches[i]);
            unknown += result.unknownChildren.length;
            orphan += result.unreachableUpdates.length;
            debugPrintSynchronously(
              'N15_SEMANTICS_DELTA ${jsonEncode({
                'case': variant,
                'update': i,
                'root': 0,
                'nodes': [
                  for (final node in batches[i]) {'id': node.id, 'traversal': node.traversal, 'hitTest': node.hitTest, 'traversalParent': node.traversalParent, 'identifier': node.identifier},
                ],
                'removed': result.removed.toList()..sort(),
                'unreachable': result.unreachableUpdates.toList()..sort(),
                'unknown': [
                  for (final edge in result.unknownChildren) {'parent': edge.parent, 'child': edge.child, 'order': edge.order},
                ],
              })}',
            );
            if (result.unknownChildren.isNotEmpty) {
              debugPrint(
                'N15 SEMANTICS $variant batch=$i unknown=${result.unknownChildren}',
              );
            }
          }
          debugPrint(
            'N15 SEMANTICS $variant updates=${batches.length} '
            'unknown=$unknown unreachable=$orphan',
          );
          if (variant == 'upstream-shape') {
            expect(
              unknown,
              greaterThan(0),
              reason: 'Pinned positive diagnostic control',
            );
          } else if (!variant.startsWith('legacy')) {
            expect(
              unknown,
              0,
              reason: 'Every child must exist in the delta or retained graph',
            );
          }
        });
      },
      semanticsEnabled: false,
      variant: TargetPlatformVariant.only(TargetPlatform.iOS),
    );
  }
}
