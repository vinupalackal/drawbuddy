import 'dart:convert';

import 'package:draw_domain/draw_domain.dart';

enum ProjectStatus { ok, conflict, storageFailure, validationFailure }

final class ProjectResult<T> {
  const ProjectResult(this.status, {this.value, this.message});
  final ProjectStatus status;
  final T? value;
  final String? message;
  bool get succeeded => status == ProjectStatus.ok;
}

typedef ProjectSummary = ({
  String id,
  String name,
  DateTime modified,
  int revision,
});
typedef ProjectReader = ({DrawingProject project, bool recovered});
typedef ProjectTransport = Future<Map<String, dynamic>> Function(
  Map<String, Object?> request,
);

/// Platform transaction engines implement this repository's operation protocol.
final class ProjectRepository {
  const ProjectRepository(this.transport);
  final ProjectTransport transport;

  Future<ProjectResult<T>> _call<T>(
    Map<String, Object?> request,
    T Function(dynamic) decode,
  ) async {
    try {
      final result = await transport(request);
      final status = ProjectStatus.values.byName(result['status'] as String);
      if (status != ProjectStatus.ok)
        return ProjectResult(status, message: result['message'] as String?);
      return ProjectResult(status, value: decode(result['value']));
    } on FormatException catch (error) {
      return ProjectResult(
        ProjectStatus.validationFailure,
        message: error.message,
      );
    } catch (_) {
      return const ProjectResult(
        ProjectStatus.storageFailure,
        message: 'Local project storage is unavailable.',
      );
    }
  }

  Map<String, Object?> _row(DrawingProject p) {
    final data = ProjectCodec.encode(p);
    ProjectCodec.decode(data);
    return {
      'id': p.id,
      'name': p.name,
      'revision': p.revision,
      'modified': p.modified.toIso8601String(),
      'text': data,
    };
  }

  Future<ProjectResult<List<ProjectSummary>>> list() =>
      _call({'op': 'list'}, (value) {
        final projects = [
          for (final row in value as List)
            (
              id: row['id'] as String,
              name: row['name'] as String,
              modified: DateTime.parse(row['modified'] as String),
              revision: row['revision'] as int,
            ),
        ];
        return projects..sort((a, b) => b.modified.compareTo(a.modified));
      });

  ProjectReader _decodeRow(dynamic row, String id) {
    if (row is! Map || row['id'] != id)
      throw const FormatException('Project is missing.');
    try {
      final text = row['text'];
      if (text is! String)
        throw const FormatException('Invalid stored project.');
      final head = ProjectCodec.decode(text);
      if (head.id != id || head.revision != row['revision'])
        throw const FormatException('Project revision mismatch.');
      return (project: head, recovered: false);
    } on FormatException {
      final previous = row['previous'];
      if (previous is! String) rethrow;
      final recovery = ProjectCodec.decode(previous);
      if (recovery.id != id || recovery.revision + 1 != row['revision'])
        rethrow;
      return (project: recovery, recovered: true);
    }
  }

  Future<ProjectResult<ProjectReader>> open(String id, {String? writer}) =>
      _call({
        'op': writer == null ? 'read' : 'acquire',
        'id': id,
        'token': writer,
      }, (row) => _decodeRow(row, id));

  Future<ProjectResult<DrawingProject>> create(
    String name, {
    DrawingDocument? document,
    String? contentId,
  }) async {
    try {
      final p = DrawingProject.create(
        name,
        document: document,
        contentId: contentId,
      );
      return _call({'op': 'create', 'id': p.id, 'row': _row(p)}, (_) => p);
    } on FormatException catch (error) {
      return ProjectResult(
        ProjectStatus.validationFailure,
        message: error.message,
      );
    }
  }

  Future<ProjectResult<DrawingProject>> save(
    DrawingProject current,
    DrawingDocument document,
    String writer, {
    String? name,
  }) async {
    try {
      final next = current.next(document: document, name: name);
      return _call({
        'op': 'save',
        'id': next.id,
        'token': writer,
        'revision': current.revision,
        'row': _row(next),
      }, (_) => next);
    } on FormatException catch (error) {
      return ProjectResult(
        ProjectStatus.validationFailure,
        message: error.message,
      );
    }
  }

  Future<ProjectResult<DrawingProject>> rename(
    DrawingProject current,
    String name,
    String writer,
  ) => save(current, current.document, writer, name: name);

  Future<ProjectResult<DrawingProject>> duplicate(
    DrawingProject p, {
    String? name,
  }) => create(name ?? p.name, document: p.document, contentId: p.contentId);

  Future<ProjectResult<void>> release(String id, String writer) =>
      _call<void>({'op': 'release', 'id': id, 'token': writer}, (_) {});

  Future<ProjectResult<void>> renew(String id, String writer) =>
      _call<void>({'op': 'renew', 'id': id, 'token': writer}, (_) {});

  Future<ProjectResult<void>> delete(String id, int revision, String writer) =>
      _call<void>({
        'op': 'delete',
        'id': id,
        'token': writer,
        'revision': revision,
      }, (_) {});

  String export(DrawingProject p) => ProjectCodec.encode(p);

  Future<ProjectResult<DrawingProject>> restore(String text) async {
    try {
      final p = ProjectCodec.decode(text);
      return duplicate(p);
    } on FormatException catch (error) {
      return ProjectResult(
        ProjectStatus.validationFailure,
        message: error.message,
      );
    }
  }
}

abstract interface class ProjectBackupAccess {
  Future<String?> pick(int sizeLimit);
  Future<void> download(String name, String text);
}

Map<String, dynamic> decodeProjectResponse(String text) =>
    jsonDecode(text) as Map<String, dynamic>;
