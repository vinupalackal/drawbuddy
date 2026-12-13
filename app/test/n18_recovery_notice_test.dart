import 'package:draw_buddy/projects.dart';
import 'package:draw_buddy/studio.dart';
import 'package:draw_domain/draw_domain.dart';
import 'package:flutter/material.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:platform_adapters/platform_adapters.dart';

void main() {
  for (final damaged in [true, false]) {
    testWidgets(
      'Studio recovery explanation persists only for a predecessor ($damaged)',
      (tester) async {
        final now = DateTime.utc(2026, 12, 12);
        final predecessor = DrawingProject(
          id: '11111111111111111111111111111111',
          name: 'Synthetic recovery fixture',
          created: now,
          modified: now,
          revision: 1,
          document: DrawingDocument.blank(),
        );
        final repo = ProjectRepository(
          (request) async => {
            'status': 'ok',
            if (request['op'] != 'release')
              'value': {
                'id': predecessor.id,
                'revision': damaged ? 2 : 1,
                'text': damaged
                    ? 'damaged head'
                    : ProjectCodec.encode(predecessor),
                'previous': ProjectCodec.encode(predecessor),
              },
          },
        );
        await tester.pumpWidget(
          MaterialApp(
            home: Scaffold(
              body: Builder(
                builder: (context) => TextButton(
                  onPressed: () =>
                      editProject(context, repo, null, predecessor.id),
                  child: const Text('Open synthetic project'),
                ),
              ),
            ),
          ),
        );
        await tester.tap(find.text('Open synthetic project'));
        await tester.pumpAndSettle();
        await tester.pump(const Duration(seconds: 6));
        await tester.pumpAndSettle();

        final studio = tester.widget<Studio>(find.byType(Studio));
        expect(studio.controller.readOnly, damaged);
        expect(studio.controller.project!.revision, 1);
        final explanation = find.bySemanticsIdentifier(
          'studio.recovery-notice',
        );
        expect(explanation, damaged ? findsOneWidget : findsNothing);
        if (damaged) {
          expect(
            find.textContaining('Recovered the previous revision.'),
            findsOneWidget,
          );
        }
        await tester.pumpWidget(const SizedBox.shrink());
      },
    );
  }
}
