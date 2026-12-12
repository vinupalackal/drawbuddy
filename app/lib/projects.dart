import 'package:draw_domain/draw_domain.dart';
import 'package:flutter/material.dart';
import 'package:platform_adapters/platform_adapters.dart';

import 'studio.dart';

class Projects extends StatefulWidget {
  const Projects({required this.repository, required this.backup, super.key});

  final ProjectRepository repository;
  final ProjectBackupAccess? backup;

  @override
  State<Projects> createState() => _ProjectsState();
}

Future<void> editProject(
  BuildContext context,
  ProjectRepository repo,
  ProjectBackupAccess? backup,
  String id,
) async {
  final writer = newDocumentId();
  final opened = await repo.open(id, writer: writer);
  final fallback = opened.status == ProjectStatus.conflict;
  final source = fallback ? await repo.open(id) : opened;
  try {
    if (!context.mounted) return;
    if (!source.succeeded) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(content: Text(source.message ?? 'Could not open project.')),
      );
      return;
    }
    final row = source.value!;
    if (row.recovered || fallback) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text(
            row.recovered
                ? 'Recovered the previous revision. Export it or save a separate copy from My Projects.'
                : 'Another tab owns this project. Opened read only.',
          ),
        ),
      );
    }
    await Navigator.push<void>(
      context,
      MaterialPageRoute(
        builder: (_) => Studio(
          controller: StudioController(
            document: row.project.document,
            project: row.project,
            backup: backup,
            readOnly: row.recovered || fallback,
            autosave: row.recovered || fallback
                ? null
                : ProjectAutosave(repo, row.project, writer),
          ),
        ),
      ),
    );
  } finally {
    if (!fallback) await repo.release(id, writer);
  }
}

class _ProjectsState extends State<Projects> {
  List<ProjectSummary> _projects = [];
  bool _busy = true;
  String? _error;

  ProjectRepository get repo => widget.repository;

  @override
  void initState() {
    super.initState();
    _refresh();
  }

  Future<void> _refresh() async {
    final result = await repo.list();
    if (!mounted) return;
    setState(() {
      _busy = false;
      _error = result.message;
      if (result.succeeded) _projects = result.value!;
    });
  }

  void _report<T>(ProjectResult<T> result) {
    if (!mounted || result.succeeded) return;
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(content: Text(result.message ?? 'Project operation failed.')),
    );
  }

  Future<void> _run(Future<void> Function() action) async {
    if (_busy) return;
    setState(() => _busy = true);
    try {
      await action();
    } catch (_) {
      _report(
        const ProjectResult<void>(
          ProjectStatus.storageFailure,
          message: 'The local file operation failed.',
        ),
      );
    } finally {
      if (mounted) await _refresh();
    }
  }

  Future<String?> _name(String title, String initial) async {
    var name = initial;
    return showDialog<String>(
      context: context,
      builder: (context) => AlertDialog(
        title: Text(title),
        content: TextFormField(
          initialValue: initial,
          onChanged: (value) => name = value,
          autofocus: true,
          maxLength: 120,
          decoration: const InputDecoration(labelText: 'Project name'),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, name.trim()),
            child: const Text('Continue'),
          ),
        ],
      ),
    );
  }

  Future<void> _new() => _run(() async {
    final name = await _name('New project', 'Untitled');
    if (name == null || !mounted) return;
    final result = await repo.create(name);
    _report(result);
    if (result.succeeded && mounted) {
      await editProject(context, repo, widget.backup, result.value!.id);
    }
  });

  Future<void> _import() => _run(() async {
    final text = await widget.backup?.pick(ProjectCodec.maxBytes);
    if (text == null) return;
    final result = await repo.restore(text);
    _report(result);
    if (result.succeeded && mounted) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Backup restored as a separate project.')),
      );
    }
  });

  Future<void> _action(ProjectSummary item, String action) => _run(() async {
    if (action == 'delete') {
      final confirmed = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: Text('Delete ${item.name}?'),
          content: const Text(
            'This removes the local project and its recovery revision. Export a backup first if needed.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Cancel'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Delete project'),
            ),
          ],
        ),
      );
      if (confirmed != true) return;
    }
    final name = action == 'rename'
        ? await _name('Rename project', item.name)
        : null;
    if (action == 'rename' && name == null) return;
    final writer = newDocumentId();
    final writing = action == 'rename' || action == 'delete';
    final result = await repo.open(item.id, writer: writing ? writer : null);
    try {
      if (!result.succeeded) {
        // An unreadable project can still be removed with explicit consent and
        // both owner and observed revision checks.
        if (action == 'delete' &&
            result.status == ProjectStatus.validationFailure) {
          _report(await repo.delete(item.id, item.revision, writer));
        } else {
          _report(result);
        }
        return;
      }
      final row = result.value!;
      switch (action) {
        case 'rename':
          if (row.recovered) {
            _report(
              const ProjectResult<void>(
                ProjectStatus.validationFailure,
                message: 'Duplicate or export the recovered revision before making changes.',
              ),
            );
          } else {
            _report(await repo.rename(row.project, name!, writer));
          }
        case 'delete':
          // Respect the revision the user saw before confirming deletion.
          _report(await repo.delete(item.id, item.revision, writer));
        case 'duplicate':
          final label = row.project.name.length > 110
              ? row.project.name.substring(0, 110)
              : row.project.name;
          _report(await repo.duplicate(row.project, name: '$label copy'));
        case 'export':
          final backup = widget.backup;
          if (!mounted || backup == null) return;
          await showDialog<void>(
            context: context,
            builder: (context) => AlertDialog(
              title: const Text('Export editable backup'),
              actions: [
                TextButton(
                  onPressed: () => Navigator.pop(context),
                  child: const Text('Cancel'),
                ),
                FilledButton(
                  onPressed: () async {
                    try {
                      await backup.download(
                        'draw-buddy-${row.project.id}.drawbuddy',
                        repo.export(row.project),
                      );
                      if (context.mounted) Navigator.pop(context);
                    } catch (_) {
                      if (context.mounted) {
                        ScaffoldMessenger.of(context).showSnackBar(
                          const SnackBar(
                            content: Text(
                              'Could not send the editable backup.',
                            ),
                          ),
                        );
                      }
                    }
                  },
                  child: const Text('Download'),
                ),
              ],
            ),
          );
      }
    } finally {
      if (writing) await repo.release(item.id, writer);
    }
  });

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('My Projects'),
      actions: [
        IconButton(
          tooltip: 'Refresh projects',
          onPressed: _busy ? null : _refresh,
          icon: const Icon(Icons.refresh),
        ),
      ],
    ),
    body: SafeArea(
      child: ListView(
        padding: const EdgeInsets.all(16),
        children: [
          Wrap(
            spacing: 12,
            children: [
              FilledButton(
                onPressed: _busy ? null : _new,
                child: const Text('New project'),
              ),
              if (widget.backup != null)
                OutlinedButton(
                  onPressed: _busy ? null : _import,
                  child: const Text('Import backup'),
                ),
            ],
          ),
          if (_busy) const LinearProgressIndicator(),
          if (_error != null) Semantics(liveRegion: true, child: Text(_error!)),
          if (!_busy && _error == null && _projects.isEmpty)
            Padding(
              padding: const EdgeInsets.symmetric(vertical: 24),
              child: Text(
                widget.backup == null
                    ? 'Create a drawing.'
                    : 'Create a drawing or import an editable backup.',
              ),
            ),
          if (_projects.isNotEmpty)
            Padding(
              padding: const EdgeInsets.only(top: 16),
              child: Text(
                'Recent projects',
                style: Theme.of(context).textTheme.titleLarge,
              ),
            ),
          for (final item in _projects)
            Semantics(
              identifier: 'project.${item.id}',
              child: ListTile(
                key: ValueKey('project.${item.id}'),
                title: Text(item.name),
                subtitle: Text(
                  'Saved revision ${item.revision} · ${MaterialLocalizations.of(context).formatShortDate(item.modified.toLocal())}',
                ),
                onTap: _busy
                    ? null
                    : () => _run(
                        () =>
                            editProject(context, repo, widget.backup, item.id),
                      ),
                trailing: PopupMenuButton<String>(
                  enabled: !_busy,
                  tooltip: 'Manage ${item.name}',
                  onSelected: (action) => _action(item, action),
                  itemBuilder: (context) => [
                    const PopupMenuItem(value: 'rename', child: Text('Rename')),
                    const PopupMenuItem(
                      value: 'duplicate',
                      child: Text('Duplicate'),
                    ),
                    if (widget.backup != null)
                      const PopupMenuItem(
                        value: 'export',
                        child: Text('Export editable backup'),
                      ),
                    const PopupMenuItem(value: 'delete', child: Text('Delete')),
                  ],
                ),
              ),
            ),
        ],
      ),
    ),
  );
}
