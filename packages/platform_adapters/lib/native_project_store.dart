import 'dart:convert';
import 'dart:io';

import 'package:draw_domain/draw_domain.dart';

/// One atomic snapshot per project keeps the head, predecessor and lease together.
final class NativeProjectStore {
  NativeProjectStore(this.directory, {DateTime Function()? clock})
    : clock = clock ?? DateTime.now;

  final Directory directory;
  final DateTime Function() clock;

  // Advisory file locks cover other processes. This queue also serializes local
  // calls because some hosts treat advisory locks as process-scoped.
  static Future<void> _queue = Future.value();

  Future<Map<String, dynamic>> call(Map<String, Object?> request) {
    final operation = _queue.then((_) => _locked(request));
    _queue = operation.then<void>((_) {}, onError: (Object _, StackTrace _) {});
    return operation;
  }

  Future<Map<String, dynamic>> _locked(Map<String, Object?> request) async {
    await directory.create(recursive: true);
    final lock = await File('${directory.path}/.projects.lock')
        .open(mode: FileMode.append);
    try {
      await lock.lock(FileLock.blockingExclusive);
      try {
        return await _run(request);
      } finally {
        await lock.unlock();
      }
    } finally {
      await lock.close();
    }
  }

  Map<String, dynamic> _ok([Object? value]) => {'status': 'ok', 'value': value};
  Map<String, dynamic> _conflict(String message) => {
    'status': 'conflict',
    'message': message,
  };

  Future<Map<String, dynamic>?> _read(File file) async {
    if (!await file.exists()) return null;
    // Both the current and previous envelopes are JSON strings in this file.
    if (await file.length() > ProjectCodec.maxBytes * 12 + 4096) {
      throw const FormatException('Local project snapshot exceeds its limit.');
    }
    return (jsonDecode(await file.readAsString()) as Map)
        .cast<String, dynamic>();
  }

  Future<void> _write(File file, Map<String, dynamic> state) async {
    final staged = File('${file.path}.pending');
    await staged.writeAsString(jsonEncode(state), flush: true);
    await staged.rename(file.path);
  }

  Future<Map<String, dynamic>> _run(Map<String, Object?> request) async {
    final op = request['op'];
    if (op == 'list') {
      final summaries = <Map<String, dynamic>>[];
      await for (final entry in directory.list(followLinks: false)) {
        if (entry is! File ||
            !RegExp(r'/[a-f0-9]{32}\.project$').hasMatch(entry.path))
          continue;
        final row = (await _read(entry))?['row'] as Map?;
        if (row != null) {
          summaries.add({
            for (final field in ['id', 'name', 'revision', 'modified'])
              field: row[field],
          });
        }
      }
      return _ok(summaries);
    }
    final id = request['id'];
    if (id is! String || !RegExp(r'^[a-f0-9]{32}$').hasMatch(id)) {
      throw const FormatException('Invalid project identifier.');
    }
    final file = File('${directory.path}/$id.project');
    final state = await _read(file);
    final current = state?['row'] as Map?;
    if (op == 'read') return _ok(current);
    if (op == 'create') {
      if (current != null) return _conflict('Project already exists.');
      final row = _validatedRow(request, id, 0);
      await _write(file, {'row': row});
      return _ok();
    }
    if (state == null || current == null) {
      return op == 'release' ? _ok() : _conflict('Project no longer exists.');
    }

    final token = request['token'];
    if (token is! String || token.isEmpty) {
      return _conflict('Editing ownership is required.');
    }
    final owner = state['owner'];
    final now = clock().millisecondsSinceEpoch;
    final until = state['until'] as int? ?? 0;
    final owns = token == owner && until > now;
    if (op == 'release') {
      if (token == owner) await _write(file, {'row': current});
      return _ok();
    }
    if (op == 'acquire' && until > now && !owns) {
      return _conflict('This project is open for editing elsewhere.');
    }
    if (op != 'acquire' && !owns) {
      return _conflict('Editing ownership expired or changed.');
    }
    Map<String, dynamic> leased(Map row) => {
      'row': row,
      'owner': token,
      'until': now + 30000,
    };
    if (op == 'acquire' || op == 'renew') {
      await _write(file, leased(current));
      return _ok(op == 'acquire' ? current : null);
    }
    if (current['revision'] != request['revision']) {
      return _conflict('The saved revision changed.');
    }
    if (op == 'delete') {
      await file.delete();
    } else if (op == 'save') {
      final next = _validatedRow(request, id, (current['revision'] as int) + 1);
      // Never replace a damaged head or its readable predecessor.
      ProjectCodec.decode(current['text'] as String);
      await _write(file, leased({...next, 'previous': current['text']}));
    } else {
      throw const FormatException('Unsupported project operation.');
    }
    return _ok();
  }

  Map<String, dynamic> _validatedRow(
    Map<String, Object?> request,
    String id,
    int revision,
  ) {
    final row = Map<String, dynamic>.from(request['row'] as Map);
    final payload = ProjectCodec.decode(row['text'] as String);
    if (row['id'] != id ||
        payload.id != id ||
        row['revision'] != revision ||
        payload.revision != revision ||
        row['name'] != payload.name) {
      throw const FormatException('Invalid project snapshot.');
    }
    return row;
  }
}
