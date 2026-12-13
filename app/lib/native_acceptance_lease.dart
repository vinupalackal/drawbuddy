// Isolated iOS acceptance instrumentation. Store behavior is unchanged.
import 'dart:convert';
import 'dart:io';

import 'package:draw_domain/draw_domain.dart';
import 'package:platform_adapters/native_project_store.dart';

final class NativeAcceptanceLease {
  NativeAcceptanceLease(this.store, this.identity, {DateTime Function()? clock})
    : clock = clock ?? DateTime.now {
    if (!RegExp(r'^app\.drawbuddy\.acceptance\.r[a-f0-9]{12}$')
        .hasMatch(identity)) {
      throw StateError('Unsafe lease probe application identity');
    }
  }

  final NativeProjectStore store;
  final String identity;
  final DateTime Function() clock;
  final _aliases = <String, String>{};
  final _created = <String>{};
  Future<void> _queued = Future.value();

  Future<Map<String, dynamic>> call(Map<String, Object?> request) {
    final operation = _queued.then((_) => _observe(request));
    _queued = operation.then<void>(
      (_) {},
      onError: (Object _, StackTrace _) {},
    );
    return operation;
  }

  String _alias(String token) =>
      _aliases.putIfAbsent(token, () => 'writer-${_aliases.length + 1}');

  Future<Map<String, dynamic>> _observe(Map<String, Object?> request) async {
    final op = request['op'];
    final id = request['id'];
    final token = request['token'];
    if (op == 'create' && id is String) {
      final result = await store.call(request);
      if (result['status'] == 'ok') _created.add(id);
      return result;
    }
    if ((op != 'acquire' && op != 'save') ||
        id is! String ||
        !_created.contains(id) ||
        token is! String ||
        token.isEmpty) {
      return store.call(request);
    }
    final file = File('${store.directory.path}/$id.project');
    final beforeBytes = await file.readAsString();
    final before = _snapshot(beforeBytes);
    final started = clock().millisecondsSinceEpoch;
    Map<String, Object?>? expired;
    final peer = NativeProjectStore(store.directory, clock: clock);
    if (op == 'acquire' &&
        (before['revision'] as int) > 0 &&
        before['owner'] == _alias(token) &&
        (before['until'] as int) <= started) {
      expired = await _attempt(peer, file, beforeBytes, token);
    }
    final result = await store.call(request);
    final finished = clock().millisecondsSinceEpoch;
    final afterBytes = await file.readAsString();
    final after = _snapshot(afterBytes);
    Map<String, Object?>? competing;
    if (result['status'] == 'ok' && (after['revision'] as int) > 0) {
      String independent;
      do {
        independent = newDocumentId();
      } while (_aliases.containsKey(independent) || independent == token);
      competing = await _attempt(peer, file, afterBytes, independent);
    }
    final log = File('${store.directory.parent.path}/acceptance-lease.ndjson');
    final record = {
      'identity': identity,
      'project': id,
      'op': op,
      'writer': _alias(token),
      'started': started,
      'finished': finished,
      'status': result['status'],
      'before': before,
      'after': after,
      'expired': ?expired,
      'competing': ?competing,
    };
    await log.writeAsString(
      '${jsonEncode(record)}\n',
      mode: FileMode.append,
      flush: true,
    );
    return result;
  }

  Map<String, Object?> _snapshot(String bytes) {
    final data = jsonDecode(bytes) as Map;
    final row = data['row'] as Map;
    final project = ProjectCodec.decode(row['text'] as String);
    if (row['id'] != project.id || row['revision'] != project.revision) {
      throw StateError('Lease probe durable row does not match document');
    }
    final owner = data['owner'];
    return {
      'project': project.id,
      'name': project.name,
      'revision': project.revision,
      'checksum': (jsonDecode(row['text'] as String) as Map)['crc32'],
      'strokes': [
        for (final layer in project.document.layers)
          for (final stroke in layer.strokes) stroke.id,
      ],
      'previous': row['previous'] == null
          ? null
          : (jsonDecode(row['previous'] as String) as Map)['crc32'],
      'owner': owner is String ? _alias(owner) : null,
      'until': data['until'],
    };
  }

  Future<Map<String, Object?>> _attempt(
    NativeProjectStore peer,
    File file,
    String bytes,
    String token,
  ) async {
    final row = (jsonDecode(bytes) as Map)['row'] as Map;
    final head = ProjectCodec.decode(row['text'] as String);
    final next = head.next(
      name: head.name == 'Fencing fixture A'
          ? 'Fencing fixture B'
          : 'Fencing fixture A',
    );
    final candidate = ProjectCodec.encode(next);
    ProjectCodec.decode(candidate);
    final at = clock().millisecondsSinceEpoch;
    final result = await peer.call({
      'op': 'save',
      'id': head.id,
      'token': token,
      'revision': head.revision,
      'row': {
        'id': next.id,
        'revision': next.revision,
        'name': next.name,
        'modified': next.modified.toIso8601String(),
        'text': candidate,
      },
    });
    final after = await file.readAsString();
    return {
      'writer': _alias(token),
      'at': at,
      'status': result['status'],
      'reason': result['message'],
      'candidate': candidate,
      'before': _snapshot(bytes),
      'after': _snapshot(after),
      'identicalBytes': bytes == after,
    };
  }
}
