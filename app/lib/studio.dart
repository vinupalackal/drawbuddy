import 'dart:async';
import 'dart:convert';
import 'dart:math' as math;

import 'package:draw_domain/draw_domain.dart';
import 'package:drawing_engine/drawing_engine.dart';
import 'package:flutter/foundation.dart';
import 'package:flutter/gestures.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:platform_adapters/platform_adapters.dart';

import 'project_platform.dart';
import 'drawing_render.dart';
import 'studio_brush_slider.dart';
import 'activities.dart';

class StudioController {
  StudioController({
    DrawingDocument? document,
    this.autosave,
    this.backup,
    this.project,
    this.readOnly = false,
  }) : history = DrawingHistory(document ?? DrawingDocument.blank());

  final DrawingHistory history;
  final ProjectAutosave? autosave;
  final ProjectBackupAccess? backup;
  final DrawingProject? project;
  final bool readOnly;
  String? activeLayerId;
  int nextLayerNumber = 2;

  void edit(DrawingDocument next) {
    history.edit(next);
    autosave?.changed(history.document);
  }

  void undo() {
    history.undo();
    autosave?.changed(history.document);
  }

  void redo() {
    history.redo();
    autosave?.changed(history.document);
  }

  Future<void> export() async {
    final saved = autosave?.head ?? project;
    if (saved == null || backup == null) return;
    final draft = DrawingProject(
      id: saved.id,
      name: saved.name,
      created: saved.created,
      modified: saved.modified,
      revision: saved.revision,
      document: history.document,
      contentId: saved.contentId,
    );
    await backup!.download(
      'draw-buddy-${saved.id}.drawbuddy',
      ProjectCodec.encode(draft),
    );
  }
}

class Studio extends StatefulWidget {
  const Studio({required this.controller, this.recovered = false, super.key});

  final StudioController controller;
  final bool recovered;

  @override
  State<Studio> createState() => _StudioState();
}

class _StudioState extends State<Studio> with WidgetsBindingObserver {
  static const palette = <(String, int)>[
    ('Charcoal', 0xff23312e),
    ('Teal', 0xff287364),
    ('Blue', 0xff365ca8),
    ('Purple', 0xff835db4),
    ('Coral', 0xffc2524c),
  ];

  DrawingHistory get history => widget.controller.history;
  DrawingDocument get document => history.document;
  int get active {
    final i = document.layers.indexWhere(
      (layer) => layer.id == widget.controller.activeLayerId,
    );
    return i < 0 ? 0 : i;
  }

  set active(int i) => widget.controller.activeLayerId = document.layers[i].id;
  Timer? _heartbeat;
  AppLifecycleListener? _lifecycle;
  bool _restoringWriter = false;
  bool _paused = false;
  final Map<int, Offset> _touches = {};
  bool _viewportGesture = false;
  static const _nativeDriver =
      kDebugMode && bool.fromEnvironment('DRAW_BUDDY_NATIVE_DRIVER');
  static const _nativeN07 =
      _nativeDriver && bool.fromEnvironment('DRAW_BUDDY_N07');
  Offset? _nativeFirstFocal;
  Offset? _nativeLastFocal;
  int _nativeGestureCount = 0;
  int _nativePeakContacts = 0;
  int _nativeInkCancellations = 0;
  Point? _nativeLastStrokeStart;
  int _nativePauses = 0;
  int _nativeResumes = 0;

  String _nativeChecksum(DrawingProject? head) => head == null
      ? ''
      : (jsonDecode(ProjectCodec.encode(head)) as Map)['crc32'] as String;

  int _nativeDocumentHash({bool omitLastStroke = false}) => Object.hash(
    document.width,
    document.height,
    document.lessonStep,
    Object.hashAll(
      document.layers.map(
        (layer) => Object.hash(
          layer.id,
          layer.name,
          layer.visible,
          layer.opacity,
          Object.hashAll(
            (omitLastStroke &&
                        layer == document.layers[active] &&
                        layer.strokes.isNotEmpty
                    ? layer.strokes.take(layer.strokes.length - 1)
                    : layer.strokes)
                .map(
                  (stroke) => Object.hash(
                    stroke.id,
                    stroke.argb,
                    stroke.width,
                    stroke.erase,
                    Object.hashAll(stroke.points),
                  ),
                ),
          ),
        ),
      ),
    ),
  );
  static const _diagnostics =
      kDebugMode && bool.fromEnvironment('DRAW_BUDDY_STUDIO_DIAGNOSTICS');
  String? _lastLayoutDiagnostic;
  bool _reportedTrackpadUpdate = false;

  void _traceStudio(String event) {
    if (_diagnostics && _mobile) debugPrint('DRAW_BUDDY_STUDIO $event');
  }

  String _nativeGestureObservation() =>
      ';activeTouches=${_touches.length};gestures=$_nativeGestureCount;'
      'firstFocalX=${_nativeFirstFocal?.dx};firstFocalY=${_nativeFirstFocal?.dy};'
      'lastFocalX=${_nativeLastFocal?.dx};lastFocalY=${_nativeLastFocal?.dy};'
      'priorHash=${_nativeDocumentHash(omitLastStroke: true)};'
      'strokeIDs=${document.layers.expand((layer) => layer.strokes).map((stroke) => stroke.id).join(",")}';

  bool get _mobile =>
      !kIsWeb &&
      (defaultTargetPlatform == TargetPlatform.android ||
          defaultTargetPlatform == TargetPlatform.iOS);

  bool _allowPop = false;
  bool _leaving = false;
  String? strokeId;
  Point Function(Offset)? _gestureTransform;

  @override
  void initState() {
    super.initState();
    if (_mobile) WidgetsBinding.instance.addObserver(this);
    final save = widget.controller.autosave;
    if (save == null) return;
    save.onChange = () {
      if (mounted) {
        warnUnsavedProject(save.dirty);
        setState(() {});
      }
    };
    void startHeartbeat() {
      _heartbeat?.cancel();
      _heartbeat = Timer.periodic(
        const Duration(seconds: 8),
        (_) => unawaited(save.renew()),
      );
    }

    startHeartbeat();
    if (_mobile) {
      _lifecycle = AppLifecycleListener(
        onPause: () {
          _paused = true;
          if (_nativeDriver) _nativePauses++;
          _heartbeat?.cancel();
          _cancelPointerSession();
          unawaited(save.flush());
        },
        onResume: () async {
          _paused = false;
          if (_leaving) return;
          setState(() => _restoringWriter = true);
          await save.resume();
          if (!mounted || _paused) return;
          if (_nativeDriver) _nativeResumes++;
          setState(() => _restoringWriter = false);
          if (!save.conflicted) startHeartbeat();
          if (kDebugMode &&
              const bool.fromEnvironment('DRAW_BUDDY_N15_LOOKUP') &&
              defaultTargetPlatform == TargetPlatform.iOS) {
            unawaited(_traceN15Recovery(_nativeResumes));
          }
        },
      );
    }
  }

  Future<void> _traceN15Recovery(int cycle) async {
    try {
      await const MethodChannel('app.drawbuddy/n15-lookup')
          .invokeMethod<void>('recoveryComplete', cycle);
    } on PlatformException {
      // Optional diagnostics cannot change the editor result.
    } on MissingPluginException {
      // Optional diagnostics cannot change the editor result.
    }
  }

  void _cancelPointerSession() {
    if (pointer case final active?) finish(active, cancel: true);
    _touches.clear();
    _viewportGesture = false;
  }

  @override
  void didChangeMetrics() {
    // A stroke uses the transform captured at pointer-down. After a viewport
    // change the old transform and old touch positions no longer describe it.
    _cancelPointerSession();
  }

  @override
  void dispose() {
    WidgetsBinding.instance.removeObserver(this);
    _heartbeat?.cancel();
    _lifecycle?.dispose();
    widget.controller.autosave?.stop();
    if (widget.controller.autosave != null) warnUnsavedProject(false);
    super.dispose();
  }

  Future<void> _leave() async {
    if (_leaving) return;
    _leaving = true;
    final save = widget.controller.autosave;
    await save?.flush();
    if (!mounted) return;
    if (save?.dirty == true) {
      final discard = await showDialog<bool>(
        context: context,
        builder: (context) => AlertDialog(
          title: const Text('Changes are not saved'),
          content: const Text(
            'Keep editing and export a backup, or close and discard the unsaved changes.',
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context, false),
              child: const Text('Keep editing'),
            ),
            TextButton(
              onPressed: () => Navigator.pop(context, true),
              child: const Text('Discard and close'),
            ),
          ],
        ),
      );
      if (discard != true || !mounted) {
        _leaving = false;
        return;
      }
    }
    setState(() => _allowPop = true);
    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (mounted) Navigator.of(context).pop();
    });
  }

  final imageDelivery = createImageDelivery();
  bool _exportingImage = false;
  bool _showGuide = true;
  Activity? get activity => findActivity(widget.controller.project?.contentId);

  Future<void> _exportImage(bool jpeg) async {
    final delivery = imageDelivery;
    if (delivery == null || _exportingImage) return;
    setState(() => _exportingImage = true);
    try {
      final png = await renderDrawingPng(document, whiteBackground: jpeg);
      final bytes = jpeg ? await delivery.encodeJpeg(png) : png;
      if (!mounted) return;
      final extension = jpeg ? 'jpg' : 'png';
      final projectName = widget.controller.project?.name ?? 'drawing';
      final safeName = projectName.replaceAll(RegExp(r'[^a-zA-Z0-9_-]+'), '-');
      await showDialog<void>(
        context: context,
        builder: (context) => AlertDialog(
          title: Text(jpeg ? 'JPEG export ready' : 'PNG export ready'),
          content: Text('${document.width} × ${document.height} pixels'),
          actions: [
            TextButton(
              onPressed: () => Navigator.pop(context),
              child: const Text('Cancel'),
            ),
            FilledButton(
              onPressed: () async {
                try {
                  await delivery.download(
                    '$safeName.$extension',
                    jpeg ? 'image/jpeg' : 'image/png',
                    bytes,
                  );
                  if (context.mounted) Navigator.pop(context);
                } catch (_) {
                  if (context.mounted) {
                    ScaffoldMessenger.of(context).showSnackBar(
                      const SnackBar(
                        content: Text('Could not send the image. Try again.'),
                      ),
                    );
                  }
                }
              },
              child: const Text('Download image'),
            ),
          ],
        ),
      );
    } catch (_) {
      if (mounted) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(
            content: Text('Image export failed. Try again from this drawing.'),
          ),
        );
      }
    } finally {
      if (mounted) setState(() => _exportingImage = false);
    }
  }

  void endPointer(int id, {required bool cancelled}) {
    final wasGesture = _viewportGesture && _touches.containsKey(id);
    final hadContact = _touches.remove(id) != null;
    if (_touches.isEmpty) _viewportGesture = false;
    if (hadContact) {
      _traceStudio(
        'touch-end contacts=${_touches.length} cancelled=$cancelled zoom=$zoom',
      );
    }
    if (!wasGesture) finish(id, cancel: cancelled);
    if (_nativeN07 && hadContact && wasGesture) setState(() {});
  }

  void updateViewport(List<Offset> before, List<Offset> after, Offset center) {
    final previousDistance = (before.first - before.last).distance;
    final distance = (after.first - after.last).distance;
    if (previousDistance < 1 || distance < 1) return;
    final previousFocal = (before.first + before.last) / 2;
    final focal = (after.first + after.last) / 2;
    if (_nativeN07) _nativeLastFocal = focal;
    final next = translateAndScaleViewport(
      current: (zoom: zoom, pan: (x: pan.dx, y: pan.dy)),
      center: (x: center.dx, y: center.dy),
      previousFocal: (x: previousFocal.dx, y: previousFocal.dy),
      focal: (x: focal.dx, y: focal.dy),
      scaleRatio: distance / previousDistance,
    );
    setState(() {
      pan = Offset(next.pan.x, next.pan.y);
      zoom = next.zoom;
    });
  }

  int color = palette.first.$2;
  double width = 18;
  double opacity = 1;
  bool erase = false;
  double zoom = 1;
  Offset pan = Offset.zero;
  int? pointer;
  List<Point> points = [];

  Stroke stroke() => Stroke(
    id: strokeId,
    points: points,
    argb: color.withAlphaValue(opacity),
    width: width,
    erase: erase,
  );

  void replaceLayer(DrawingLayer layer) {
    final layers = [...document.layers];
    layers[active] = layer;
    widget.controller.edit(document.withLayers(layers));
  }

  void finish(int id, {required bool cancel}) {
    if (pointer != id) return;
    setState(() {
      if (!cancel && points.isNotEmpty) {
        if (_nativeDriver) _nativeLastStrokeStart = points.first;
        final layer = document.layers[active];
        replaceLayer(layer.copyWith(strokes: [...layer.strokes, stroke()]));
      }
      pointer = null;
      points = [];
      strokeId = null;
      _gestureTransform = null;
    });
  }

  void moveLayer(int delta) {
    final layers = [...document.layers];
    final destination = active + delta;
    layers.insert(destination, layers.removeAt(active));
    widget.controller.edit(document.withLayers(layers));
    active = destination;
  }

  Future<void> showLayers() => showModalBottomSheet<void>(
    context: context,
    isScrollControlled: true,
    builder: (context) => StatefulBuilder(
      builder: (context, updateSheet) {
        void change(VoidCallback action) {
          setState(action);
          updateSheet(() {});
        }

        final layers = document.layers;
        final current = layers[active];
        return SafeArea(
          child: ConstrainedBox(
            constraints: BoxConstraints(
              maxHeight: MediaQuery.sizeOf(context).height * .72,
            ),
            child: ListView(
              shrinkWrap: true,
              padding: const EdgeInsets.all(16),
              children: [
                Text('Layers', style: Theme.of(context).textTheme.titleLarge),
                for (final (index, layer) in layers.indexed)
                  ListTile(
                    selected: index == active,
                    title: Text(layer.name),
                    onTap: () => change(() => active = index),
                    trailing: IconButton(
                      tooltip: layer.visible
                          ? 'Hide ${layer.name}'
                          : 'Show ${layer.name}',
                      icon: Icon(
                        layer.visible ? Icons.visibility : Icons.visibility_off,
                      ),
                      onPressed: () => change(() {
                        active = index;
                        replaceLayer(layer.copyWith(visible: !layer.visible));
                      }),
                    ),
                  ),
                Text('${current.name} opacity'),
                Slider(
                  value: current.opacity,
                  divisions: 20,
                  semanticFormatterCallback: (value) =>
                      '${(value * 100).round()} percent layer opacity',
                  onChanged: (value) => change(
                    () => replaceLayer(current.copyWith(opacity: value)),
                  ),
                ),
                Wrap(
                  children: [
                    TextButton(
                      onPressed: () => change(() {
                        final name =
                            'Layer ${widget.controller.nextLayerNumber++}';
                        widget.controller.edit(
                          document.withLayers([
                            ...layers,
                            DrawingLayer(name: name),
                          ]),
                        );
                        active = layers.length;
                      }),
                      child: const Text('Add layer'),
                    ),
                    TextButton(
                      onPressed: active > 0
                          ? () => change(() => moveLayer(-1))
                          : null,
                      child: const Text('Move back'),
                    ),
                    TextButton(
                      onPressed: active + 1 < layers.length
                          ? () => change(() => moveLayer(1))
                          : null,
                      child: const Text('Move forward'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        );
      },
    ),
  );

  @override
  Widget build(BuildContext context) {
    final editing =
        _restoringWriter || pointer != null || widget.controller.readOnly;
    final save = widget.controller.autosave;
    return PopScope(
      canPop: save == null || _allowPop,
      onPopInvokedWithResult: (didPop, _) {
        if (!didPop) unawaited(_leave());
      },
      child: Scaffold(
        appBar: AppBar(
          title: Text(widget.controller.project?.name ?? 'Free Drawing Studio'),
          actions: [
            if (imageDelivery != null)
              PopupMenuButton<bool>(
                tooltip: 'Export image',
                enabled: !_exportingImage,
                onSelected: (jpeg) => unawaited(_exportImage(jpeg)),
                itemBuilder: (_) => const [
                  PopupMenuItem(value: false, child: Text('Export PNG')),
                  PopupMenuItem(value: true, child: Text('Export JPEG')),
                ],
              ),
            if (widget.controller.backup != null)
              IconButton(
                tooltip: 'Export editable backup',
                onPressed: () async {
                  try {
                    await widget.controller.export();
                  } catch (_) {
                    if (mounted) {
                      ScaffoldMessenger.of(this.context).showSnackBar(
                        const SnackBar(
                          content: Text('Could not send the editable backup.'),
                        ),
                      );
                    }
                  }
                },
                icon: const Icon(Icons.download),
              ),
            if (save?.state == SaveState.failed)
              TextButton(
                onPressed: _restoringWriter
                    ? null
                    : () => unawaited(_mobile ? save!.resume() : save!.flush()),
                child: const Text('Retry save'),
              ),
          ],
        ),
        body: SafeArea(
          child: Builder(
            builder: (context) {
              const recoveryExplanation =
                  'Recovered the previous revision. Export it or save a separate copy from My Projects.';
              final controls = <Widget>[
                if (widget.recovered)
                  Padding(
                    padding: const EdgeInsets.fromLTRB(12, 8, 12, 4),
                    child: Semantics(
                      identifier: 'studio.recovery-notice',
                      container: true,
                      label: recoveryExplanation,
                      excludeSemantics: true,
                      child: const Text(recoveryExplanation),
                    ),
                  ),
                SingleChildScrollView(
                  scrollDirection: Axis.horizontal,
                  padding: const EdgeInsets.symmetric(horizontal: 8),
                  child: Row(
                    children: [
                      ChoiceChip(
                        key: const ValueKey('studio.brush'),
                        label: const Text('Brush'),
                        selected: !erase,
                        onSelected: editing
                            ? null
                            : (_) => setState(() => erase = false),
                      ),
                      const SizedBox(width: 8),
                      ChoiceChip(
                        key: const ValueKey('studio.eraser'),
                        label: const Text('Eraser'),
                        selected: erase,
                        onSelected: editing
                            ? null
                            : (_) => setState(() => erase = true),
                      ),
                      IconButton(
                        key: const ValueKey('studio.undo'),
                        tooltip: 'Undo',
                        onPressed: !editing && history.canUndo
                            ? () => setState(() {
                                widget.controller.undo();
                              })
                            : null,
                        icon: const Icon(Icons.undo),
                      ),
                      IconButton(
                        key: const ValueKey('studio.redo'),
                        tooltip: 'Redo',
                        onPressed: !editing && history.canRedo
                            ? () => setState(() {
                                widget.controller.redo();
                              })
                            : null,
                        icon: const Icon(Icons.redo),
                      ),
                      TextButton(
                        onPressed: editing ? null : showLayers,
                        child: const Text('Layers'),
                      ),
                      for (final (label, factor) in [
                        ('Zoom in', 1.25),
                        ('Zoom out', .8),
                      ])
                        TextButton(
                          onPressed: editing
                              ? null
                              : () => setState(
                                  () => zoom = (zoom * factor).clamp(.5, 4),
                                ),
                          child: Text(label),
                        ),
                      for (final (label, delta) in [
                        ('Pan left', const Offset(-28, 0)),
                        ('Pan right', const Offset(28, 0)),
                        ('Pan up', const Offset(0, -28)),
                        ('Pan down', const Offset(0, 28)),
                      ])
                        TextButton(
                          onPressed: editing
                              ? null
                              : () => setState(() => pan += delta),
                          child: Text(label),
                        ),
                      TextButton(
                        onPressed: editing
                            ? null
                            : () => setState(() {
                                zoom = 1;
                                pan = Offset.zero;
                              }),
                        child: const Text('Reset view'),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  child: Wrap(
                    spacing: 16,
                    crossAxisAlignment: WrapCrossAlignment.center,
                    children: [
                      DropdownButton<int>(
                        value: color,
                        items: [
                          for (final (name, argb) in palette)
                            DropdownMenuItem(value: argb, child: Text(name)),
                        ],
                        onChanged: editing
                            ? null
                            : (value) => setState(() => color = value ?? color),
                      ),
                      SizedBox(
                        width: 155,
                        child: StudioBrushSlider(
                          identifier: 'studio.brush-width',
                          label: 'Brush width',
                          value: width,
                          min: 2,
                          max: 100,
                          format: (value) => 'Brush width ${value.round()}',
                          onChanged: editing
                              ? null
                              : (value) => setState(() => width = value),
                        ),
                      ),
                      SizedBox(
                        width: 155,
                        child: StudioBrushSlider(
                          identifier: 'studio.brush-opacity',
                          label: 'Brush opacity',
                          value: opacity,
                          min: .1,
                          max: 1,
                          format: (value) =>
                              'Brush opacity ${(100 * value).round()} percent',
                          onChanged: editing
                              ? null
                              : (value) => setState(() => opacity = value),
                        ),
                      ),
                    ],
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 12),
                  child: Semantics(
                    liveRegion: true,
                    child: Text(
                      '${document.layers[active].name} · ${switch (save?.state) {
                        SaveState.saved => 'Saved',
                        SaveState.unsaved => 'Unsaved changes',
                        SaveState.saving => 'Saving…',
                        SaveState.failed => 'Save failed. ${save?.message ?? ''}',
                        SaveState.conflict => 'Revision conflict. ${save?.message ?? ''} Export your edits before closing.',
                        null => widget.controller.readOnly ? 'Read only' : 'Drawing is kept for this session only',
                      }}',
                    ),
                  ),
                ),
                if (activity case final content?)
                  Padding(
                    padding: const EdgeInsets.symmetric(horizontal: 12),
                    child: Wrap(
                      spacing: 8,
                      crossAxisAlignment: WrapCrossAlignment.center,
                      children: [
                        Text(
                          content.instructions[document.lessonStep.clamp(
                            0,
                            content.instructions.length - 1,
                          )],
                        ),
                        if (content.instructions.length > 1) ...[
                          TextButton(
                            onPressed: editing || document.lessonStep == 0
                                ? null
                                : () => setState(
                                    () => widget.controller.edit(
                                      document.withLessonStep(
                                        document.lessonStep - 1,
                                      ),
                                    ),
                                  ),
                            child: const Text('Previous step'),
                          ),
                          TextButton(
                            onPressed:
                                editing ||
                                    document.lessonStep >=
                                        content.instructions.length - 1
                                ? null
                                : () => setState(
                                    () => widget.controller.edit(
                                      document.withLessonStep(
                                        document.lessonStep + 1,
                                      ),
                                    ),
                                  ),
                            child: const Text('Next step'),
                          ),
                        ],
                        TextButton(
                          onPressed: () =>
                              setState(() => _showGuide = !_showGuide),
                          child: Text(
                            _showGuide ? 'Hide reference' : 'Show reference',
                          ),
                        ),
                      ],
                    ),
                  ),
              ];
              return Column(
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  if (_mobile)
                    Flexible(
                      child: SingleChildScrollView(
                        primary: false,
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.stretch,
                          children: controls,
                        ),
                      ),
                    )
                  else
                    ...controls,
                  Expanded(
                    flex: _mobile ? 2 : 1,
                    child: Padding(
                      padding: const EdgeInsets.all(12),
                      child: LayoutBuilder(
                        builder: (context, limits) {
                          final scale =
                              math.min(
                                limits.maxWidth / document.width,
                                limits.maxHeight / document.height,
                              ) *
                              zoom;
                          final size = Size(
                            document.width * scale,
                            document.height * scale,
                          );
                          final origin =
                              Offset(
                                (limits.maxWidth - size.width) / 2,
                                (limits.maxHeight - size.height) / 2,
                              ) +
                              pan;
                          final surface = origin & size;
                          if (_diagnostics && _mobile) {
                            final view = View.of(context);
                            final inset = EdgeInsets.fromViewPadding(
                              view.viewPadding,
                              view.devicePixelRatio,
                            );
                            final descriptor =
                                'layout physical=${view.physicalSize} '
                                'dpr=${view.devicePixelRatio} safe-padding=$inset '
                                'canvas=${limits.biggest}';
                            if (descriptor != _lastLayoutDiagnostic) {
                              _lastLayoutDiagnostic = descriptor;
                              _traceStudio(descriptor);
                            }
                          }
                          Point sample(Offset position) => toDocument(
                            (x: position.dx, y: position.dy),
                            (x: origin.dx, y: origin.dy),
                            scale,
                          );
                          final nativeView = _nativeDriver
                              ? View.of(context)
                              : null;
                          final nativeInsets = nativeView == null
                              ? EdgeInsets.zero
                              : EdgeInsets.fromViewPadding(
                                  nativeView.viewPadding,
                                  nativeView.devicePixelRatio,
                                );
                          return Semantics(
                            identifier: 'studio.canvas',
                            value: _nativeDriver
                                ? 'zoom=$zoom;panX=${pan.dx};panY=${pan.dy};'
                                      'ink=${document.layers.fold(0, (sum, layer) => sum + layer.strokes.length)};'
                                      'hash=${_nativeDocumentHash()};contacts=$_nativePeakContacts;'
                                      'cancels=$_nativeInkCancellations;'
                                      'scale=$scale;originX=${origin.dx};originY=${origin.dy};'
                                      'readOnly=${widget.controller.readOnly ? 1 : 0};'
                                      'project=${widget.controller.project?.id ?? ''};'
                                      'revision=${save?.head.revision ?? widget.controller.project?.revision ?? -1};'
                                      'checksum=${_nativeChecksum(save?.head ?? widget.controller.project)};'
                                      'saved=${save?.state == SaveState.saved && !save!.dirty ? 1 : 0};'
                                      'pauses=$_nativePauses;resumes=$_nativeResumes;'
                                      'dpr=${nativeView?.devicePixelRatio};'
                                      'safeLeft=${nativeInsets.left};safeTop=${nativeInsets.top};'
                                      'safeRight=${nativeInsets.right};safeBottom=${nativeInsets.bottom};'
                                      'lastX=${_nativeLastStrokeStart?.x};lastY=${_nativeLastStrokeStart?.y}'
                                      '${_nativeN07 ? _nativeGestureObservation() : ""}'
                                : null,
                            label: 'Drawing canvas',
                            child: Listener(
                              behavior: HitTestBehavior.opaque,
                              onPointerPanZoomStart: _diagnostics && _mobile
                                  ? (event) {
                                      _reportedTrackpadUpdate = false;
                                      _traceStudio(
                                        'pan-zoom-start kind=${event.kind.name}',
                                      );
                                    }
                                  : null,
                              onPointerPanZoomUpdate: _diagnostics && _mobile
                                  ? (event) {
                                      if (!_reportedTrackpadUpdate) {
                                        _reportedTrackpadUpdate = true;
                                        _traceStudio(
                                          'pan-zoom-update kind=${event.kind.name}',
                                        );
                                      }
                                    }
                                  : null,
                              onPointerPanZoomEnd: _diagnostics && _mobile
                                  ? (event) => _traceStudio(
                                      'pan-zoom-end kind=${event.kind.name}',
                                    )
                                  : null,
                              onPointerDown: (event) {
                                _traceStudio(
                                  'pointer-down kind=${event.kind.name}',
                                );
                                if (_mobile &&
                                    event.kind == PointerDeviceKind.touch) {
                                  _touches[event.pointer] = event.localPosition;
                                  if (_nativeDriver) {
                                    _nativePeakContacts = math.max(
                                      _nativePeakContacts,
                                      _touches.length,
                                    );
                                  }
                                  _traceStudio(
                                    'touch-down contacts=${_touches.length}',
                                  );
                                  if (_nativeN07 &&
                                      _touches.length == 2 &&
                                      !_viewportGesture) {
                                    _nativeGestureCount++;
                                    _nativeFirstFocal =
                                        (_touches.values.first +
                                            _touches.values.last) /
                                        2;
                                    _nativeLastFocal = _nativeFirstFocal;
                                  }
                                  if (_touches.length >= 2) {
                                    _viewportGesture = true;
                                    if (pointer case final active?) {
                                      if (_nativeDriver && points.isNotEmpty) {
                                        _nativeInkCancellations++;
                                      }
                                      finish(active, cancel: true);
                                    }
                                  }
                                  if (_viewportGesture) return;
                                }
                                if (pointer != null ||
                                    _restoringWriter ||
                                    widget.controller.readOnly ||
                                    (event.kind == PointerDeviceKind.mouse &&
                                        event.buttons != kPrimaryButton) ||
                                    !surface.contains(event.localPosition) ||
                                    !document.layers[active].visible) {
                                  return;
                                }
                                setState(() {
                                  pointer = event.pointer;
                                  strokeId = newDocumentId();
                                  _gestureTransform = sample;
                                  points = [sample(event.localPosition)];
                                });
                              },
                              onPointerMove: (event) {
                                if (_touches.containsKey(event.pointer)) {
                                  final before = _touches.values
                                      .take(2)
                                      .toList();
                                  _touches[event.pointer] = event.localPosition;
                                  if (_viewportGesture) {
                                    if (before.length == 2 &&
                                        _touches.keys
                                            .take(2)
                                            .contains(event.pointer)) {
                                      updateViewport(
                                        before,
                                        _touches.values.take(2).toList(),
                                        Offset(
                                          limits.maxWidth / 2,
                                          limits.maxHeight / 2,
                                        ),
                                      );
                                    }
                                    return;
                                  }
                                }
                                if (pointer != event.pointer) return;
                                setState(() {
                                  final point = _gestureTransform!(
                                    event.localPosition,
                                  );
                                  points.add((
                                    x: point.x
                                        .clamp(0, document.width)
                                        .toDouble(),
                                    y: point.y
                                        .clamp(0, document.height)
                                        .toDouble(),
                                  ));
                                });
                              },
                              onPointerUp: (event) =>
                                  endPointer(event.pointer, cancelled: false),
                              onPointerCancel: (event) =>
                                  endPointer(event.pointer, cancelled: true),
                              child: CustomPaint(
                                key: const ValueKey('drawing-surface'),
                                painter: _DrawingPainter(
                                  document,
                                  surface,
                                  scale,
                                  active,
                                  points.isEmpty ? null : stroke(),
                                  _showGuide ? activity : null,
                                ),
                                child: const SizedBox.expand(),
                              ),
                            ),
                          );
                        },
                      ),
                    ),
                  ),
                ],
              );
            },
          ),
        ),
      ),
    );
  }
}

extension on int {
  int withAlphaValue(double opacity) =>
      (this & 0x00ffffff) | ((opacity * 255).round() << 24);
}

class _DrawingPainter extends CustomPainter {
  const _DrawingPainter(
    this.document,
    this.surface,
    this.scale,
    this.active,
    this.preview,
    this.guide,
  );

  final DrawingDocument document;
  final Rect surface;
  final double scale;
  final int active;
  final Stroke? preview;
  final Activity? guide;

  @override
  void paint(Canvas canvas, Size size) {
    canvas.save();
    canvas.clipRect(surface.intersect(Offset.zero & size));
    canvas.drawRect(surface, Paint()..color = Colors.white);
    if (guide != null) {
      paintActivityGuide(canvas, guide!, surface, step: document.lessonStep);
    }
    canvas.translate(surface.left, surface.top);
    canvas.scale(scale);
    paintDrawing(canvas, document, active: active, preview: preview);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _DrawingPainter oldDelegate) =>
      oldDelegate.document != document ||
      oldDelegate.surface != surface ||
      oldDelegate.preview != preview ||
      oldDelegate.active != active ||
      oldDelegate.guide != guide;
}
