import 'dart:async';

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

import 'studio.dart';
import 'activities.dart';
import 'project_platform.dart';
import 'projects.dart';

void main() {
  const app = DrawBuddy();
  runApp(
    kDebugMode &&
            !kIsWeb &&
            defaultTargetPlatform == TargetPlatform.iOS &&
            const bool.fromEnvironment('DRAW_BUDDY_RETAIN_ACCEPTANCE_SEMANTICS')
        ? const NativeAcceptanceSemantics(report: _reportSemantics, child: app)
        : app,
  );
}

Future<void> _reportSemantics(Map<String, Object> record) async {
  try {
    await const MethodChannel('app.drawbuddy/local-projects')
        .invokeMethod<void>('recordAcceptanceSemantics', record);
  } catch (error) {
    debugPrint('NATIVE_ACCEPTANCE_SEMANTICS_PROBE: ${error.runtimeType}');
  }
}

/// Keeps the Flutter semantics tree available to the isolated XCTest client.
class NativeAcceptanceSemantics extends StatefulWidget {
  const NativeAcceptanceSemantics({
    required this.child,
    this.report,
    super.key,
  });

  final Widget child;
  final Future<void> Function(Map<String, Object>)? report;

  @override
  State<NativeAcceptanceSemantics> createState() =>
      _NativeAcceptanceSemanticsState();
}

class _NativeAcceptanceSemanticsState extends State<NativeAcceptanceSemantics>
    with WidgetsBindingObserver {
  late final SemanticsHandle _handle;
  int _lifecycleGeneration = 0;
  static const _lookup = MethodChannel('app.drawbuddy/n15-lookup');
  static const _lookupEnabled =
      kDebugMode && bool.fromEnvironment('DRAW_BUDDY_N15_LOOKUP');
  int? _lastResumeFrameGeneration;

  @override
  void initState() {
    super.initState();
    _handle = SemanticsBinding.instance.ensureSemantics();
    if (widget.report == null) return;
    WidgetsBinding.instance.addObserver(this);
    if (_lookupEnabled) {
      _lookup.setMethodCallHandler((call) async {
        if (call.method != 'sample') throw MissingPluginException();
        return _semanticsSnapshot();
      });
    }
    _capture('retained');
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    final generation = ++_lifecycleGeneration;
    _capture('${state.name}:before-frame');
    if (state != AppLifecycleState.resumed) return;
    // Observe a naturally scheduled frame. Do not request one for this probe.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted &&
          generation == _lifecycleGeneration &&
          WidgetsBinding.instance.lifecycleState == AppLifecycleState.resumed) {
        if (_lookupEnabled) _lastResumeFrameGeneration = generation;
        _capture('resumed:after-frame');
      }
    });
  }

  void _capture(String stage) {
    final report = widget.report;
    if (report == null) return;
    unawaited(report({'stage': stage, ..._semanticsSnapshot()}));
  }

  Map<String, Object> _semanticsSnapshot() {
    var canvas = false;
    var home = false;
    final identifiers = _lookupEnabled ? <String>{} : null;
    void inspect(SemanticsNode node) {
      final id = node.getSemanticsData().identifier;
      canvas |= id == 'studio.canvas';
      home |= id == 'home.free-drawing-studio';
      if (identifiers != null &&
          identifiers.length < 32 &&
          (id.startsWith('studio.') || id.startsWith('home.')) &&
          id.length <= 70) {
        identifiers.add(id);
      }
      node.visitChildren((child) {
        inspect(child);
        return true;
      });
    }

    for (final view in RendererBinding.instance.renderViews) {
      final root = view.debugSemantics;
      if (root != null) inspect(root);
    }
    return {
      'semanticsEnabled': SemanticsBinding.instance.semanticsEnabled,
      'platformSemanticsEnabled':
          WidgetsBinding.instance.platformDispatcher.semanticsEnabled,
      'canvas': canvas,
      'home': home,
      if (_lookupEnabled) ...{
        'lifecycle': WidgetsBinding.instance.lifecycleState?.name ?? 'unknown',
        'generation': _lifecycleGeneration,
        'identifiers': identifiers!.toList()..sort(),
        'resumeFrameGeneration': _lastResumeFrameGeneration ?? -1,
      },
    };
  }

  @override
  void dispose() {
    if (widget.report != null) {
      WidgetsBinding.instance.removeObserver(this);
      if (_lookupEnabled) _lookup.setMethodCallHandler(null);
    }
    _handle.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => widget.child;
}

class DrawBuddy extends StatefulWidget {
  const DrawBuddy({super.key});

  @override
  State<DrawBuddy> createState() => _DrawBuddyState();
}

class _DrawBuddyState extends State<DrawBuddy> {
  ThemeMode theme = ThemeMode.system;

  @override
  Widget build(BuildContext context) => MaterialApp(
    debugShowCheckedModeBanner: false,
    title: 'Draw Buddy',
    theme: ThemeData(colorSchemeSeed: const Color(0xff285b51)),
    darkTheme: ThemeData(
      colorSchemeSeed: const Color(0xff91cfba),
      brightness: Brightness.dark,
    ),
    themeMode: theme,
    home: Dashboard(
      theme: theme,
      onThemeChanged: (value) => setState(() => theme = value),
    ),
  );
}

const modules = [
  (title: 'Free Drawing Studio', icon: Icons.brush_outlined),
  (title: 'Learn to Draw', icon: Icons.school_outlined),
  (title: 'Coloring Studio', icon: Icons.palette_outlined),
  (title: 'Tracing Studio', icon: Icons.gesture),
  (title: 'My Projects', icon: Icons.folder_outlined),
  (title: 'Paper Companion', icon: Icons.description_outlined),
  (title: 'Content Library', icon: Icons.library_books_outlined),
  (title: 'Backup and Recovery', icon: Icons.backup_outlined),
];

class Dashboard extends StatefulWidget {
  const Dashboard({
    required this.theme,
    required this.onThemeChanged,
    super.key,
  });

  final ThemeMode theme;
  final ValueChanged<ThemeMode> onThemeChanged;

  @override
  State<Dashboard> createState() => _DashboardState();
}

class _DashboardState extends State<Dashboard> {
  final studio = StudioController();
  final repository = createProjectRepository();
  final backup = createProjectBackupAccess();
  bool launching = false;

  Future<void> _newDrawing() async {
    if (launching) return;
    setState(() => launching = true);
    try {
      final result = await repository!.create('Untitled');
      if (!mounted) return;
      if (result.succeeded) {
        await editProject(context, repository!, backup, result.value!.id);
      } else {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(
              result.message ?? 'Could not create a local project.',
            ),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => launching = false);
    }
  }

  void openModule(String title) {
    final kind = switch (title) {
      'Learn to Draw' => ActivityKind.learn,
      'Coloring Studio' => ActivityKind.color,
      'Tracing Studio' => ActivityKind.trace,
      'Paper Companion' => ActivityKind.paper,
      _ => null,
    };
    if (kind != null || title == 'Content Library') {
      Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => ActivityLibrary(
            title: title,
            repository: repository,
            backup: backup,
            kind: kind,
          ),
        ),
      );
      return;
    }
    if (repository != null) {
      if (title == 'Free Drawing Studio') {
        _newDrawing();
        return;
      }
      if (title == 'My Projects' || title == 'Backup and Recovery') {
        Navigator.of(context).push(
          MaterialPageRoute<void>(
            builder: (_) => Projects(repository: repository!, backup: backup),
          ),
        );
        return;
      }
    }
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => switch (title) {
          'Free Drawing Studio' => Studio(controller: studio),
          'Settings' => Settings(
            initial: widget.theme,
            onChanged: widget.onThemeChanged,
          ),
          _ => Scaffold(
            appBar: AppBar(title: Text(title)),
            body: const Center(
              child: Text('This workspace is in development.'),
            ),
          ),
        },
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(
      title: const Text('Draw Buddy'),
      actions: [
        IconButton(
          tooltip: 'Settings',
          onPressed: () => openModule('Settings'),
          icon: const Icon(Icons.settings_outlined),
        ),
      ],
    ),
    body: SafeArea(
      child: Center(
        child: ConstrainedBox(
          constraints: const BoxConstraints(maxWidth: 880),
          child: ListView(
            padding: const EdgeInsets.all(20),
            children: [
              Text('Home', style: Theme.of(context).textTheme.headlineLarge),
              const SizedBox(height: 16),
              for (final module in modules)
                Semantics(
                  identifier:
                      'home.${module.title.toLowerCase().replaceAll(' ', '-')}',
                  child: ListTile(
                    key: ValueKey(
                      'home.${module.title.toLowerCase().replaceAll(' ', '-')}',
                    ),
                    leading: Icon(module.icon),
                    title: Text(module.title),
                    trailing: const Icon(Icons.chevron_right),
                    onTap: () => openModule(module.title),
                  ),
                ),
            ],
          ),
        ),
      ),
    ),
  );
}

class Settings extends StatefulWidget {
  const Settings({required this.initial, required this.onChanged, super.key});

  final ThemeMode initial;
  final ValueChanged<ThemeMode> onChanged;

  @override
  State<Settings> createState() => _SettingsState();
}

class _SettingsState extends State<Settings> {
  late ThemeMode selected = widget.initial;

  @override
  Widget build(BuildContext context) => Scaffold(
    appBar: AppBar(title: const Text('Settings')),
    body: Padding(
      padding: const EdgeInsets.all(20),
      child: RadioGroup<ThemeMode>(
        groupValue: selected,
        onChanged: (mode) {
          if (mode == null) return;
          setState(() => selected = mode);
          widget.onChanged(mode);
        },
        child: ListView(
          children: [
            for (final (mode, label) in const [
              (ThemeMode.system, 'System theme'),
              (ThemeMode.light, 'Light theme'),
              (ThemeMode.dark, 'Dark theme'),
            ])
              RadioListTile<ThemeMode>(value: mode, title: Text(label)),
            Text(
              Theme.of(context).brightness == Brightness.dark
                  ? 'Current appearance: dark'
                  : 'Current appearance: light',
            ),
          ],
        ),
      ),
    ),
  );
}
