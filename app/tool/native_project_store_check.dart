import 'dart:convert';
import 'dart:io';

import 'package:draw_domain/draw_domain.dart';
import 'package:platform_adapters/native_project_store.dart';
import 'package:platform_adapters/platform_adapters.dart';

void check(bool result, String message) {
  if (!result) throw StateError(message);
  stdout.writeln('PASS $message');
}

Future<void> main() async {
  final directory = await Directory.systemTemp.createTemp('draw-buddy-native-');
  try {
    var now = DateTime.utc(2026, 12, 12);
    final first = ProjectRepository(
      NativeProjectStore(directory, clock: () => now).call,
    );
    final second = ProjectRepository(
      NativeProjectStore(directory, clock: () => now).call,
    );

    final initial = (await first.create(
      'Native practice',
      contentId: 'kite-lesson-v1',
    )).value!;
    final id = initial.id;
    check(
      (await second.list()).value!.single.id == id,
      'created project visible from second repository',
    );
    final locks = await Future.wait([
      first.open(id, writer: 'first'),
      second.open(id, writer: 'second'),
    ]);
    check(
      locks.first.succeeded && locks.last.status == ProjectStatus.conflict,
      'one concurrent writer',
    );
    final applied = initial.document.withLessonStep(1);
    final saved = (await first.save(initial, applied, 'first')).value!;
    check(saved.revision == 1, 'native commit advances revision');
    final pending = File('${directory.path}/$id.project.pending');
    await pending.writeAsString('interrupted write');
    check(
      (await second.open(id)).value!.project.revision == 1,
      'interrupted stage preserves committed head',
    );

    now = now.add(const Duration(seconds: 31));
    check(
      (await second.open(id, writer: 'second')).succeeded,
      'expired owner can be replaced',
    );
    check(
      (await first.save(saved, applied, 'first')).status ==
          ProjectStatus.conflict,
      'stale owner is fenced',
    );
    check(
      (await second.save(initial, applied, 'second')).status ==
          ProjectStatus.conflict,
      'stale revision is fenced',
    );
    check(
      (await second.open(id)).value!.project.document.lessonStep == 1,
      'reopen preserves pinned activity progress',
    );

    final lifecycle = ProjectAutosave(second, saved, 'second');
    now = now.add(const Duration(seconds: 31));
    lifecycle.changed(saved.document.withLessonStep(2));
    await lifecycle.resume();
    check(
      lifecycle.head.revision == 2 && !lifecycle.dirty,
      'foreground reacquires an expired unchanged head and commits the draft',
    );
    await second.release(id, 'second');
    final competing = (await first.open(id, writer: 'first')).value!.project;
    final newer = (await first.save(competing, applied, 'first')).value!;
    await first.release(id, 'first');
    lifecycle.changed(saved.document);
    await lifecycle.resume();
    check(
      lifecycle.conflicted && lifecycle.dirty,
      'foreground cannot overwrite a newer revision and retains the draft',
    );
    lifecycle.stop();
    check(
      (await second.open(id)).value!.project.revision == newer.revision,
      'restart sees the newest committed snapshot',
    );
    final restored = await first.restore(ProjectCodec.encode(newer));
    check(
      restored.succeeded &&
          restored.value!.id != id &&
          restored.value!.contentId == newer.contentId,
      'native editable backup restores into a separate project',
    );

    final head = File('${directory.path}/$id.project');
    final snapshot =
        jsonDecode(await head.readAsString()) as Map<String, dynamic>;
    (snapshot['row'] as Map)['text'] = 'corrupt';
    await head.writeAsString(jsonEncode(snapshot), flush: true);
    final recovered = (await first.open(id)).value!;
    check(
      recovered.recovered && recovered.project.revision == newer.revision - 1,
      'damaged head exposes the preceding revision',
    );
    final damagedRow = jsonEncode(snapshot['row']);
    final neighbor = File('${directory.path}/${restored.value!.id}.project');
    final neighborBytes = await neighbor.readAsString();
    check(
      (await second.open(id, writer: 'second')).value!.recovered,
      'expired or absent lease acquires without altering the predecessor',
    );
    final acquired = await head.readAsString();
    final acquiredState = jsonDecode(acquired) as Map<String, dynamic>;
    check(
      acquiredState['owner'] == 'second' &&
          acquiredState['until'] == now.millisecondsSinceEpoch + 30000 &&
          jsonEncode(acquiredState['row']) == damagedRow,
      'recovery acquisition changes only permitted lease fields',
    );
    check(
      (await first.open(id, writer: 'first')).status ==
              ProjectStatus.conflict &&
          await head.readAsString() == acquired,
      'active lease rejects a competing recovery writer without mutation',
    );
    check(
      !(await second.save(newer, applied, 'second')).succeeded,
      'damaged head cannot be silently replaced',
    );
    check(
      (await first.open(id)).value!.recovered &&
          await head.readAsString() == acquired &&
          await neighbor.readAsString() == neighborBytes,
      'rejected write leaves exact damaged head, predecessor and neighbor bytes intact',
    );

    final fixture = (await first.create('Clean foreground retry')).value!;
    final store = NativeProjectStore(directory, clock: () => now);
    var available = true;
    final retryRepository = ProjectRepository((request) {
      if (!available) {
        throw const FileSystemException('Injected storage failure');
      }
      return store.call(request);
    });
    final committed = (await retryRepository.open(
      fixture.id,
      writer: 'clean-editor',
    )).value!.project;
    final retry = ProjectAutosave(retryRepository, committed, 'clean-editor');
    final beforeRetry = ProjectCodec.encode(committed);
    try {
      now = now.add(const Duration(seconds: 31));
      available = false;
      await retry.resume();
      check(
        retry.state == SaveState.failed && !retry.dirty,
        'clean foreground storage failure is visible without a draft',
      );
      available = true;
      await retry.resume();
      check(
        retry.state == SaveState.saved &&
            retry.message == null &&
            ProjectCodec.encode(retry.head) == beforeRetry,
        'successful clean foreground retry clears failure without changing the committed head',
      );
      check(
        (await first.save(
              committed,
              committed.document,
              'stale-editor',
            )).status ==
            ProjectStatus.conflict,
        'independent writer cannot overwrite the reacquired clean head',
      );
      now = now.add(const Duration(seconds: 31));
      await retry.resume();
      check(
        retry.state == SaveState.saved &&
            ProjectCodec.encode(
                  (await first.open(fixture.id)).value!.project,
                ) ==
                beforeRetry,
        'repeated expired lease recovery preserves the exact committed project',
      );
      available = false;
      retry.changed(committed.document.withLessonStep(1));
      await retry.resume();
      check(
        retry.state == SaveState.failed &&
            retry.dirty &&
            ProjectCodec.encode(
                  (await first.open(fixture.id)).value!.project,
                ) ==
                beforeRetry,
        'failed foreground retry retains the draft and preserves the durable head',
      );
      available = true;
      await retry.resume();
      check(
        retry.state == SaveState.saved &&
            !retry.dirty &&
            (await first.open(fixture.id)).value!.project.revision ==
                committed.revision + 1,
        'recovered foreground retry commits the pending draft exactly once',
      );
    } finally {
      retry.stop();
    }
  } finally {
    await directory.delete(recursive: true);
  }
}
