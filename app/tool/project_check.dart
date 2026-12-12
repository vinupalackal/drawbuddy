import 'dart:async';

import 'package:draw_domain/draw_domain.dart';
import 'package:platform_adapters/platform_adapters.dart';

void check(bool passed, String name) {
  if (!passed) throw StateError(name);
}

final class StoreFixture {
  final rows = <String, Map<String, dynamic>>{};
  final writers = <String, String>{};
  bool failSave = false;
  Completer<void>? pauseSave;

  Future<Map<String, dynamic>> call(Map<String, Object?> request) async {
    final op = request['op'];
    final id = request['id'];
    final writer = request['token'];
    final current = rows[id];
    Map<String, dynamic> ok([Object? value]) => {
      'status': 'ok',
      'value': value,
    };
    const conflict = {'status': 'conflict', 'message': 'stale'};
    switch (op) {
      case 'list':
        return ok(rows.values.toList());
      case 'create':
        if (current != null) return conflict;
        rows[id as String] = Map<String, dynamic>.from(request['row'] as Map);
        return ok();
      case 'read':
        return ok(current);
      case 'acquire':
        if (current == null || (writers[id] != null && writers[id] != writer)) {
          return conflict;
        }
        writers[id as String] = writer as String;
        return ok(current);
      case 'renew':
        return writers[id] == writer ? ok() : conflict;
      case 'release':
        if (writers[id] == writer) writers.remove(id);
        return ok();
      case 'delete':
        if (writers[id] != writer ||
            current?['revision'] != request['revision']) {
          return conflict;
        }
        rows.remove(id);
        writers.remove(id);
        return ok();
      case 'save':
        await pauseSave?.future;
        if (writers[id] != writer ||
            current?['revision'] != request['revision']) {
          return conflict;
        }
        if (failSave) {
          return {'status': 'storageFailure', 'message': 'injected abort'};
        }
        rows[id as String] = {
          ...Map<String, dynamic>.from(request['row'] as Map),
          'previous': current!['text'],
        };
        return ok();
    }
    throw StateError('Unknown operation.');
  }
}

Future<void> main() async {
  final starter = DrawingProject.create(
    'Authored attempt',
    contentId: 'kite-lesson-v1',
  );
  final attempt = starter.next(document: starter.document.withLessonStep(2));
  final reopenedAttempt = ProjectCodec.decode(ProjectCodec.encode(attempt));
  check(
    reopenedAttempt.contentId == 'kite-lesson-v1' &&
        reopenedAttempt.document.lessonStep == 2,
    'versioned activity and step survive project serialization',
  );
  check(
    ProjectCodec.decode(ProjectCodec.encode(starter)).document.lessonStep == 0,
    'legacy v1 document without progress starts at step zero',
  );
  // Fixed v1 fixture from before the optional lessonStep field was emitted.
  const legacyBackup =
      r'{"project":"{\"schema\":1,\"id\":\"00000000000000000000000000000001\",\"name\":\"Legacy kite\",\"created\":\"2026-12-01T14:00:00.000Z\",\"modified\":\"2026-12-02T14:00:00.000Z\",\"revision\":3,\"contentId\":\"kite-lesson-v1\",\"width\":2048,\"height\":2048,\"layers\":[{\"id\":\"00000000000000000000000000000002\",\"name\":\"Layer 1\",\"visible\":true,\"opacity\":1000000,\"strokes\":[{\"id\":\"00000000000000000000000000000003\",\"argb\":4280435812,\"width\":18000000,\"erase\":false,\"points\":[[5000000,9000000],[12000000,16000000]]}]}]}","crc32":"c43e2498"}';
  final legacy = ProjectCodec.decode(legacyBackup);
  check(
    legacy.id == '00000000000000000000000000000001' &&
        legacy.contentId == 'kite-lesson-v1' &&
        legacy.revision == 3 &&
        legacy.document.lessonStep == 0 &&
        legacy.document.layers.single.strokes.single.id ==
            '00000000000000000000000000000003',
    'fixed v1 fixture preserves identity, revision, content and editable ink',
  );
  check(
    ProjectCodec.encode(legacy) == legacyBackup,
    'v1 compatibility requires no rewrite or migration',
  );
  final fixture = StoreFixture();
  final repo = ProjectRepository(fixture.call);
  final start = (await repo.create(
    'A local project',
    contentId: 'lesson-1',
  )).value!;
  final id = start.id;
  check((await repo.list()).value!.single.id == id, 'create/list');
  check((await repo.open(id, writer: 'one')).succeeded, 'acquire');
  check(
    (await repo.open(id, writer: 'two')).status == ProjectStatus.conflict,
    'single writer',
  );
  final original = start.document.layers.single;
  final ink = Stroke(
    points: [(x: 12.25, y: 90.125)],
    argb: 0x80287364,
    width: 18,
  );
  final painted = start.document.withLayers([
    original.copyWith(strokes: [ink], opacity: .75, visible: false),
    DrawingLayer(name: 'second'),
  ]);
  final auto = ProjectAutosave(
    repo,
    start,
    'one',
    delay: const Duration(milliseconds: 5),
  );
  fixture.pauseSave = Completer<void>();
  auto.changed(painted);
  check(auto.state == SaveState.unsaved, 'autosave starts dirty');
  await Future<void>.delayed(const Duration(milliseconds: 10));
  check(auto.state == SaveState.saving, 'scheduled save started');
  auto.changed(painted.withLayers(painted.layers.reversed));
  fixture.pauseSave!.complete();
  fixture.pauseSave = null;
  await auto.flush();
  check(
    auto.head.revision == 2 && auto.state == SaveState.saved,
    'rapid edits drain transaction queue',
  );
  final reopened = (await repo.open(id)).value!.project;
  final layer = reopened.document.layers.last;
  check(
    layer.id == original.id &&
        !layer.visible &&
        layer.opacity == .75 &&
        layer.strokes.single.id == ink.id &&
        layer.strokes.single.points.single == ink.points.single,
    'round trip preserves layers and strokes',
  );
  check(
    ProjectCodec.encode(reopened) ==
        ProjectCodec.encode(ProjectCodec.decode(ProjectCodec.encode(reopened))),
    'canonical serialization',
  );
  check(
    (await repo.save(start, painted, 'one')).status == ProjectStatus.conflict,
    'stale revision',
  );

  fixture.failSave = true;
  auto.changed(start.document);
  await auto.flush();
  check(
    auto.dirty && auto.state == SaveState.failed,
    'failed save retains draft',
  );
  check(
    (await repo.open(id)).value!.project.revision == 2,
    'aborted write preserves head',
  );
  fixture.failSave = false;
  await auto.flush();
  check(
    auto.head.revision == 3 && auto.state == SaveState.saved,
    'retry commits draft',
  );

  final renamed = (await repo.rename(auto.head, 'Renamed', 'one')).value!;
  check(
    renamed.id == id && renamed.revision == 4 && renamed.name == 'Renamed',
    'rename revision',
  );
  final copy = (await repo.duplicate(reopened)).value!;
  check(
    copy.id != id && copy.document.layers.last.id == original.id,
    'duplicate separate identity',
  );
  final backup = repo.export(reopened);
  final imported = (await repo.restore(backup)).value!;
  check(
    imported.id != id &&
        imported.contentId == 'lesson-1' &&
        imported.document.layers.last.strokes.single.id == ink.id,
    'backup restore as new project',
  );
  final before = fixture.rows.length;
  check(
    (await repo.restore(backup.replaceFirst('crc32', 'wrong'))).status ==
            ProjectStatus.validationFailure &&
        fixture.rows.length == before,
    'bad import leaves existing data untouched',
  );
  fixture.rows[id]!['text'] = 'damaged';
  final recovered = (await repo.open(id)).value!;
  check(
    recovered.recovered && recovered.project.revision == 3,
    'recover last validated revision',
  );
  final predecessor = fixture.rows[id]!['previous'];
  fixture.rows[id]!['previous'] = ProjectCodec.encode(imported);
  check(
    (await repo.open(id)).status == ProjectStatus.validationFailure,
    'foreign predecessor is rejected',
  );
  fixture.rows[id]!['previous'] = ProjectCodec.encode(reopened);
  check(
    (await repo.open(id)).status == ProjectStatus.validationFailure,
    'nonadjacent predecessor is rejected',
  );
  fixture.rows[id]!['previous'] = predecessor;
  check(
    (await repo.open(id)).value!.recovered &&
        fixture.rows[id]!['text'] == 'damaged',
    'recovery reads a valid predecessor without rewriting the damaged head',
  );
  await repo.release(id, 'one');
  check(
    (await repo.delete(id, 4, 'one')).status == ProjectStatus.conflict,
    'stale delete rejected',
  );
  auto.stop();
  // This standalone runner exits nonzero on the first failed invariant.
}
