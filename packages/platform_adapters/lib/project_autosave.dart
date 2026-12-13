import 'dart:async';

import 'package:draw_domain/draw_domain.dart';

import 'project_repository.dart';

enum SaveState { saved, unsaved, saving, failed, conflict }

final class ProjectAutosave {
  ProjectAutosave(
    this.repository,
    this.head,
    this.writer, {
    this.delay = const Duration(milliseconds: 250),
  });

  final ProjectRepository repository;
  final String writer;
  final Duration delay;
  DrawingProject head;
  DrawingDocument? _pending;
  Future<void>? _running;
  Timer? _timer;
  bool _stopped = false;
  SaveState state = SaveState.saved;
  String? message;
  void Function()? onChange;

  bool get dirty => _pending != null || _running != null;
  bool get conflicted => state == SaveState.conflict;

  void changed(DrawingDocument document) {
    _pending = document;
    if (conflicted) return;
    if (_running == null) _notify(SaveState.unsaved);
    _timer?.cancel();
    _timer = Timer(delay, () => unawaited(flush()));
  }

  Future<void> flush() {
    _timer?.cancel();
    if (_running != null) return _running!;
    if (_pending == null || conflicted) return Future.value();
    // Defer the drain so callbacks see the in-flight state before the first save.
    return _running = Future<void>.microtask(_drain).whenComplete(() {
      _running = null;
      onChange?.call();
    });
  }

  Future<void> _drain() async {
    while (_pending != null && !conflicted) {
      final snapshot = _pending!;
      _pending = null;
      _notify(SaveState.saving);
      final result = await repository.save(head, snapshot, writer);
      if (!result.succeeded) {
        _pending ??= snapshot;
        message = result.message;
        _notify(
          result.status == ProjectStatus.conflict
              ? SaveState.conflict
              : SaveState.failed,
        );
        return;
      }
      head = result.value!;
    }
    if (!conflicted) _notify(SaveState.saved);
  }

  Future<void> renew() async {
    final result = await repository.renew(head.id, writer);
    if (result.status == ProjectStatus.conflict) {
      message = result.message;
      _notify(SaveState.conflict);
    }
  }

  // A suspended writer may outlive its lease. Reacquire only if the
  // durable head is still the one this editor started from.
  Future<void> resume() async {
    await _running;
    if (_stopped || conflicted) return;
    final opened = await repository.open(head.id, writer: writer);
    if (_stopped) {
      if (opened.succeeded) await repository.release(head.id, writer);
      return;
    }
    final current = opened.value;
    if (!opened.succeeded ||
        current == null ||
        current.recovered ||
        current.project.revision != head.revision) {
      if (opened.succeeded) await repository.release(head.id, writer);
      message =
          opened.message ??
          'The saved revision changed while the app was away.';
      _notify(
        opened.status == ProjectStatus.storageFailure
            ? SaveState.failed
            : SaveState.conflict,
      );
      return;
    }
    if (!dirty && state == SaveState.failed) _notify(SaveState.saved);
    await flush();
  }

  void _notify(SaveState next) {
    state = next;
    if (next == SaveState.saved || next == SaveState.unsaved) message = null;
    onChange?.call();
  }

  void stop() {
    _stopped = true;
    _timer?.cancel();
    onChange = null;
  }
}
