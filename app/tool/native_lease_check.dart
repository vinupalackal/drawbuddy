import 'dart:convert';
import 'dart:io';

import 'package:draw_buddy/native_acceptance_lease.dart';
import 'package:draw_domain/draw_domain.dart';
import 'package:platform_adapters/native_project_store.dart';
import 'package:platform_adapters/platform_adapters.dart';

void require(bool condition, String label) {
  if (!condition) throw StateError(label);
  stdout.writeln('PASS $label');
}

Future<void> main(List<String> args) async {
  final root = await Directory.systemTemp.createTemp('drawbuddy-lease-check-');
  try {
    for (final scenario in ['N15', 'N16']) {
      final directory = Directory('${root.path}/$scenario/projects');
      var now = DateTime.utc(2026);
      final store = NativeProjectStore(directory, clock: () => now);
      const identity = 'app.drawbuddy.acceptance.r123456789abc';
      final probe = NativeAcceptanceLease(store, identity, clock: () => now);
      final repo = ProjectRepository(probe.call);
      final project = (await repo.create('Synthetic lease check')).value!;
      const token = 'actual-app-writer-token';
      (await repo.open(project.id, writer: token)).value!;
      final document = project.document.withLayers([
        project.document.layers.single.copyWith(
          strokes: [
            Stroke(
              points: [(x: 1, y: 2), (x: 3, y: 4)],
              argb: 0xff000000,
              width: 5,
            ),
          ],
        ),
      ]);
      final baseline = (await repo.save(project, document, token)).value!;
      now = now.add(Duration(seconds: scenario == 'N15' ? 31 : 1));
      final resumed = (await repo.open(
        project.id,
        writer: token,
      )).value!.project;
      require(
        resumed.revision == baseline.revision,
        '$scenario reacquisition retains head',
      );
      now = now.add(const Duration(seconds: 1));
      if (scenario == 'N15') {
        require(
          (await repo.open(project.id, writer: token)).succeeded,
          '$scenario second reacquisition',
        );
      } else {
        final edited = document.withLayers([
          document.layers.single.copyWith(
            strokes: [
              ...document.layers.single.strokes,
              Stroke(
                points: [(x: 5, y: 6), (x: 7, y: 8)],
                argb: 0xff000000,
                width: 5,
              ),
            ],
          ),
        ]);
        require(
          (await repo.save(baseline, edited, token)).succeeded,
          '$scenario continued editing',
        );
      }
      final raw = await File('${directory.parent.path}/acceptance-lease.ndjson')
          .readAsString();
      final records = LineSplitter.split(raw)
          .map((line) => jsonDecode(line) as Map)
          .toList();
      final active = records
          .where((record) => record['competing'] != null)
          .toList();
      require(
        active.length == 3 &&
            active.every(
              (record) =>
                  record['competing']['status'] == 'conflict' &&
                  record['competing']['identicalBytes'] == true &&
                  record['after']['owner'] == record['writer'] &&
                  record['competing']['writer'] != record['writer'],
            ),
        '$scenario actual repository rejects independent writes without mutation',
      );
      require(
        !raw.contains(token),
        '$scenario report redacts application token',
      );
      require(
        scenario == 'N16'
            ? active[1]['expired'] == null
            : active[1]['expired']['status'] == 'conflict' &&
                  active[1]['expired']['identicalBytes'] == true &&
                  active[1]['expired']['writer'] == active[1]['writer'],
        '$scenario distinguishes active reacquisition from expired-token fencing',
      );
      final persisted = jsonDecode(
        await File('${directory.path}/${project.id}.project').readAsString(),
      ) as Map;
      require(
        persisted['owner'] == token &&
            persisted['row']['revision'] == (scenario == 'N15' ? 1 : 2),
        '$scenario real final ownership and revision',
      );
      if (args.length == 1) {
        await File('${args.single}/$scenario.json').writeAsString(
          jsonEncode({
            'identity': identity,
            'events': records,
            'persisted': {
              'row': persisted['row'],
              'until': persisted['until'],
              'ownerPresent': true,
            },
          }),
        );
      }
    }
  } finally {
    await root.delete(recursive: true);
  }
}
