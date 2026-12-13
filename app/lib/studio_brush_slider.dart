import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';

/// Keeps Studio's Material slider and its indicator in one semantics subtree.
class StudioBrushSlider extends StatefulWidget {
  const StudioBrushSlider({
    required this.identifier,
    required this.label,
    required this.value,
    required this.min,
    required this.max,
    required this.format,
    required this.onChanged,
    super.key,
  });

  final String identifier, label;
  final double value, min, max;
  final String Function(double) format;
  final ValueChanged<double>? onChanged;

  @override
  State<StudioBrushSlider> createState() => _StudioBrushSliderState();
}

class _StudioBrushSliderState extends State<StudioBrushSlider> {
  final _focus = FocusNode();

  @override
  void initState() {
    super.initState();
    _focus.addListener(_focusChanged);
  }

  void _focusChanged() => setState(() {});

  @override
  void dispose() {
    _focus.removeListener(_focusChanged);
    _focus.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final nativeIos = !kIsWeb && defaultTargetPlatform == TargetPlatform.iOS;
    final slider = Slider(
      key: ValueKey(widget.identifier),
      value: widget.value,
      min: widget.min,
      max: widget.max,
      focusNode: nativeIos ? _focus : null,
      semanticFormatterCallback: widget.format,
      onChanged: widget.onChanged,
    );
    if (!nativeIos) return slider;

    final enabled = widget.onChanged != null;
    // Match the pinned continuous Material slider's iOS accessibility step.
    final range = widget.max - widget.min;
    final normalized = (widget.value - widget.min) / range;
    final increment = widget.min + range * (normalized + .1).clamp(0, 1);
    final decrement = widget.min + range * (normalized - .1).clamp(0, 1);
    return Semantics(
      identifier: widget.identifier,
      label: widget.label,
      slider: true,
      enabled: enabled,
      focusable: enabled,
      focused: enabled && _focus.hasFocus,
      onFocus: enabled ? _focus.requestFocus : null,
      value: widget.format(widget.value),
      minValue: widget.format(widget.min),
      maxValue: widget.format(widget.max),
      increasedValue: widget.format(increment),
      decreasedValue: widget.format(decrement),
      onIncrease: enabled ? () => widget.onChanged!(increment) : null,
      onDecrease: enabled ? () => widget.onChanged!(decrement) : null,
      // Slider's OverlayPortal uses its nearest Overlay. Keep both the anchor
      // and value indicator under ExcludeSemantics.
      child: ExcludeSemantics(
        child: Overlay.wrap(
          clipBehavior: Clip.none,
          alwaysSizeToContent: true,
          child: slider,
        ),
      ),
    );
  }
}
