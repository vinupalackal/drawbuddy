import 'package:flutter/material.dart';

import 'studio.dart';
import 'activities.dart';
import 'project_platform.dart';
import 'projects.dart';

void main() => runApp(const DrawBuddy());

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
