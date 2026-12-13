import 'dart:async';
import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/rendering.dart';
import 'package:flutter/services.dart';

const variant = String.fromEnvironment(
  'REPRO_VARIANT',
  defaultValue: 'reference',
);

Future<void> main() async {
  WidgetsFlutterBinding.ensureInitialized();
  Future<bool> Function()? recovery;
  if (variant == 'recovery') {
    final directory = await Directory.systemTemp.createTemp('ax-recovery-');
    final checkpoint = await File('${directory.path}/checkpoint')
        .writeAsString('synthetic-head-v1');
    recovery = () async =>
        await checkpoint.readAsString() == 'synthetic-head-v1';
  }
  runApp(Fixture(variant: variant, recovery: recovery));
}

class Fixture extends StatelessWidget {
  const Fixture({required this.variant, this.recovery, super.key});

  final String variant;
  final Future<bool> Function()? recovery;

  @override
  Widget build(BuildContext context) {
    final editor = Probe(variant: variant, recovery: recovery);
    return MaterialApp(
      home: variant == 'route'
          ? Scaffold(
              body: Builder(
                builder: (context) => Center(
                  child: Semantics(
                    identifier: 'repro.open',
                    child: FilledButton(
                      onPressed: () => Navigator.of(
                        context,
                      ).push<void>(MaterialPageRoute(builder: (_) => editor)),
                      child: const Text('Open fixture editor'),
                    ),
                  ),
                ),
              ),
            )
          : editor,
    );
  }
}

class Probe extends StatefulWidget {
  const Probe({this.variant = 'reference', this.recovery, super.key});

  final String variant;
  final Future<bool> Function()? recovery;

  @override
  State<Probe> createState() => _ProbeState();
}

class _ProbeState extends State<Probe> with WidgetsBindingObserver {
  late final SemanticsHandle _semantics;
  int _generation = 0;
  int _presses = 0;
  AppLifecycleListener? _recoveryListener;
  Animation<double>? _routeAnimation;

  @override
  void initState() {
    super.initState();
    _semantics = SemanticsBinding.instance.ensureSemantics();
    WidgetsBinding.instance.addObserver(this);
    if (widget.recovery != null) {
      _recoveryListener = AppLifecycleListener(onResume: _recover);
    }
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) _record('initial:after-frame');
    });
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (widget.variant != 'route') return;
    final animation = ModalRoute.of(context)?.animation;
    if (identical(animation, _routeAnimation)) return;
    _routeAnimation?.removeStatusListener(_routeStatusChanged);
    _routeAnimation = animation;
    animation?.addStatusListener(_routeStatusChanged);
    if (animation != null) _routeStatusChanged(animation.status);
  }

  void _routeStatusChanged(AnimationStatus status) {
    if (status != AnimationStatus.completed) return;
    final animation = _routeAnimation;
    animation?.removeStatusListener(_routeStatusChanged);
    // Observe the frame completing entry. Do not request a diagnostic frame.
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted && identical(animation, _routeAnimation)) {
        _record('route:after-transition');
      }
    });
  }

  @override
  void didChangeAppLifecycleState(AppLifecycleState state) {
    final generation = ++_generation;
    _record('${state.name}:before-frame');
    if (state == AppLifecycleState.resumed) {
      WidgetsBinding.instance.addPostFrameCallback((_) {
        if (mounted && generation == _generation) {
          _record('resumed:after-frame');
        }
      });
    }
  }

  Future<void> _recover() async {
    final generation = _generation;
    _record('recovery:start');
    var restored = false;
    try {
      restored = await widget.recovery!();
    } on FileSystemException {
      // Keep failure observable without converting it into a frame request.
    }
    if (mounted && generation == _generation) {
      _record(restored ? 'recovery:done' : 'recovery:failed');
    }
  }

  void _record(String stage) {
    final identifiers = <String>{};
    void visit(SemanticsNode node) {
      identifiers.add(node.getSemanticsData().identifier);
      node.visitChildren((child) {
        visit(child);
        return true;
      });
    }

    for (final view in RendererBinding.instance.renderViews) {
      final root = view.debugSemantics;
      if (root != null) visit(root);
    }
    unawaited(
      _send({
        'stage': stage,
        'variant': widget.variant,
        'generation': _generation,
        'dartButton': identifiers.contains('repro.button'),
        'dartCanvas': identifiers.contains('repro.canvas'),
        'semanticsEnabled': SemanticsBinding.instance.semanticsEnabled,
        'platformSemanticsEnabled':
            WidgetsBinding.instance.platformDispatcher.semanticsEnabled,
      }),
    );
  }

  Future<void> _send(Map<String, Object> observation) async {
    try {
      await const MethodChannel('drawbuddy/repro')
          .invokeMethod<void>('sample', observation);
    } on PlatformException catch (error) {
      debugPrint('REPRO_PROBE_ERROR ${error.code}');
    }
  }

  @override
  void dispose() {
    _routeAnimation?.removeStatusListener(_routeStatusChanged);
    _recoveryListener?.dispose();
    WidgetsBinding.instance.removeObserver(this);
    _semantics.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => Scaffold(
    body: Center(
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          Semantics(
            identifier: 'repro.button',
            child: FilledButton(
              onPressed: () => setState(() => _presses++),
              child: const Text('Flutter control'),
            ),
          ),
          Semantics(
            identifier: 'repro.canvas',
            label: 'Canvas-like surface',
            child: SizedBox(
              width: 180,
              height: 160,
              child: widget.variant == 'paint'
                  ? CustomPaint(painter: SurfacePainter(_presses))
                  : ColoredBox(
                      color: _presses.isEven ? Colors.blueGrey : Colors.teal,
                    ),
            ),
          ),
        ],
      ),
    ),
  );
}

class SurfacePainter extends CustomPainter {
  const SurfacePainter(this.presses);
  final int presses;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.drawLine(
      Offset(size.width * .25, size.height * .25),
      Offset(size.width * .75, size.height * .75),
      Paint()
        ..color = presses.isEven ? Colors.blueGrey : Colors.teal
        ..strokeWidth = 4,
    );
  }

  @override
  bool shouldRepaint(SurfacePainter oldDelegate) =>
      oldDelegate.presses != presses;
}
