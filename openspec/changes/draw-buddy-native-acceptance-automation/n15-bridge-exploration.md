# N15 Flutter iOS bridge exploration

**N15_TARGETED_SEMANTICS_EVIDENCE_REQUIRED.** Issue #1, E.1 and N15 remain
open. The [N15 test plan](n15-test-plan.md) and
[evidence matrix](implementation-evidence.md) preserve the earlier findings.
No application behavior, SDK files, toolchain, acceptance verdict or
unrelated ticket was changed.

## Pinned source and applicability

The lIN6lT report (local artifact: `app/results/native-acceptance-lIN6lT/report.json`)
binds Flutter 3.47.9 framework
`c197ca5199e9ee5661e865596c9c07294dfab51c`, engine
`89c39edfdfae2949f6806e4a315c0c08522238b7`, Dart 3.13.7, and Xcode 27.2
`27B52` on iOS 27.2. Cycle 1 passed. Cycle 2 failed the XCTest canvas
lookup at line 143. At the natural second resume frame Dart and UIKit both
exposed the canvas. At timeout and the hierarchy capture, Dart still
contained it and the active, visible FlutterView's UIKit container did not.
Window, view and root tags were stable across the terminal observations.
The first-cycle expired-token rejection, reacquisition and both observed
fencing checks preserved the committed drawing. No final readback was
recorded.

[Flutter #190357](https://github.com/flutter/flutter/issues/190357) documents
a pushed-route Material Slider that emits an unclaimed traversal child;
its Windows symptom differs from N15. [PR #193372](https://github.com/flutter/flutter/pull/193372)
explains that the entering route's zero-opacity anchor can be excluded from
semantics while OverlayPortal's deferred child is visited by the overlay.
The update omits the corresponding parent edges but could still serialize
the child. The PR skips the missing-parent subtree and re-dirties affected
nodes and hit-test parents on traversal-parent changes. Its merge commit
`b304cf18b68` is not an ancestor of the pinned framework. Local tags
containing it were 3.51.0 prereleases; no compatible stable upgrade with
both fixes was verified.

The pinned iOS `accessibility_bridge.mm` lines 84–116 resolves both child
lists through GetOrCreateObject. Lines 291–296 look up the retained native
object first and then index the current updates map. An ID missing in
both inserts a default SemanticsNode (ID 0 in `semantics_node.h:134`).
Insertion while traversing an unordered map may invalidate iterators on
rehash. If the newly inserted default is later processed, it can overwrite
root semantics with an empty child list. The bridge prunes native objects
unreachable from root through traversal children (lines 199–203, 324–328).
Publication at lines 155–164 retains an already installed root container.
SemanticsObjectContainer has a weak underlying object (`SemanticsObject.h:235`)
and exposes its children in `SemanticsObject.mm:909–925`. A still-present
root wrapper therefore does not establish that its subtree is intact.

[Flutter #194541](https://github.com/flutter/flutter/issues/194541) reports
that exact chain with pushed sliders, proposes ignoring unknown children
rather than inserting defaults, and remains open in the reviewed issue.
The reporter showed it on 3.47.3/iOS release; the duplicate reports a
3.47.6 physical-device tab/slider case and the discussion includes a
3.47.5 simulator case with a scrollable sheet. An upstream triager did not
reproduce it with Accessibility Inspector in a simulator. Applicability
here is supported by the actual pinned source, not the version similarity.
The published issue's opening/scrolling triggers are distinct from N15's
observed resume timing. Neither the issue nor Draw Buddy's stable terminal
root tag identifies which mutation occurred.

## Studio structures

| Location | Relevant behavior |
| --- | --- |
| `app/lib/projects.dart:47–63`, `editProject` | Pushes Studio on a MaterialPageRoute with a repository-backed controller. Session entry in `app/lib/main.dart:238–265` also uses pushed routes. |
| `app/lib/studio.dart:662–684` | Material Slider controls for brush width (2–100, key `studio.brush-width`) and opacity (0.1–1), both dynamically enabled and using semantic value formatters. The pinned `material/slider.dart:1009` wraps its result with a value-indicator OverlayPortal. |
| `app/lib/studio.dart:430–480`, layers sheet | Dialog sheet/ListView with selectable layers, visibility buttons and a Material Slider for layer opacity. The N15 test did not open it. |
| `app/lib/studio.dart:562–637, 763–771` | Scrollable tools and mobile panel, Brush/Eraser ChoiceChips, Layers button, explicit zoom/pan/reset controls. Zoom is not a slider. Theme RadioGroup is a separate route in `main.dart:344–358`. |
| `app/lib/studio.dart:181–215, 691–710` | Pause cancels the heartbeat and flushes, async resume toggles restoring state and completes recovery. The dynamic live region and enabled controls can produce semantics updates. No known edge from those updates is recorded. |
| `app/lib/studio.dart:825–955` | Explicit `studio.canvas` semantics and value, pointer listener and CustomPaint, with conditional guide content elsewhere in the editor. No explicit Studio MergeSemantics, ExcludeSemantics or traversal IDs. Material components and OverlayPortal contribute their own relationships. |

This establishes a relevant trigger family, especially the always-visible
brush sliders on an entered route reconfigured during lifecycle changes.
It does not establish the emitted dangling reference or the native mutation.

## Investigative tests and next evidence

The test-only [capture](../../../app/test/n15_semantics_exploration_test.dart)
uses a custom widget binding's `createSemanticsUpdateBuilder` and forwards
SDK update arguments untouched. It serializes ordered batches of root and
node IDs, traversal and hit-test children, traversal parent, and allowlisted
synthetic identifiers. It exercises the actual mobile Studio route and
brush slider, the upstream pushed Material Slider shape, and a portal-free
CupertinoSlider with explicit adjustable semantics as a comparison. It
keeps initial transition frames and drives a widget-level lifecycle sequence.
This synthetic widget lifecycle is not a native resume or acceptance run.

The [graph model](../../../app/test/support/retained_semantics_graph.dart)
looks up IDs in the current delta plus the prior retained set, and prunes
by root traversal just as this bridge does. Unknown edges are evaluated
for each updated node in both child orders, including updates to unreachable
nodes. A serialized unreachable node by itself is separate from a later
unknown edge. The model stops short of emulating unsafe map mutation or
claiming the native bridge accepted the next state after a malformed delta.
Eight VM controls passed: full trees, forward references, valid incremental
retention, orphan/pruned reference distinction, independent hit-test
references, root reachability and removal. The widget capture compiled and
analyzed, but the localhost socket bind blocked execution before assertions.
No actual serialized Studio graph, dangling ID or avoided defect was
observed in this environment. 82 Node regressions and 13 strict OpenSpec
validations passed.

**E.1, DB-AS-032/040 and DB-AS-045 traceability.** Graph tests identify the
candidate publication input. Widget controls establish the specific control
and actions and must compare actual increment/decrement and endpoint
behavior. Native tests still require the unchanged qualified identifier
lookup, two foreground cycles, writer recovery, fencing and durable head.
Before releasing any control change, test keyboard focus, arrow keys,
labels and current/min/max values, adjustable actions and clamping,
VoiceOver, drag, the layer sheet if changed, and applicable Web/Android
regression journeys. Preserve N16 acceptance and rerun its focused
regressions if the eventual correction affects shared behavior.

Run the **new widget capture first**, not another unchanged simulator test:

```sh
(cd app && flutter test --no-pub test/n15_semantics_exploration_test.dart --reporter expanded)
```

If Flutter emits an unknown reference, compare its ID and batch with the
upstream-shaped and portal-free controls before proposing a correction.
If widget evidence is insufficient, Apply should add a bounded delta
recorder in an isolated acceptance entry point only, forwarding real SDK
builder updates. Start at initial root, retain or checkpoint the complete
graph and record the first invalid delta with node and edge IDs, generation
and sequence, correlated monotonic markers and a native root-structure
sample before/after the affected update. Record gaps and overflow as
inconclusive. Native root type/count/first-child evidence alone cannot
establish an unknown child ID. An engine-side trace of the actual map entry
and prune is a separate proposal if the app-side delta correlates but still
cannot establish the chain. Do not patch the installed SDK. Run a new
isolated N15 simulator only after that additional evidence is implemented,
or after a demonstrated fix changes the tested behavior.

## Correction options and decision threshold

| Option | Applicability, risks and tests |
| --- | --- |
| A. Correct an app-specific semantics relation | Applicable if actual deltas identify an app-created relation. No explicit Studio traversal relation has been found. Small change if verified. Test Studio lifecycle and equivalent existing names/actions and all E.1 gates. Existing architecture scope only. |
| B. Portal-free adjustable control or safely contained explicit semantics | Candidate if captured invalid edges lead to Material Slider's overlay. Plain ExcludeSemantics alone may leave the portal child outside the excluded subtree, as documented in #194541. Prefer a portal-free or fully contained control after demonstrating suppression. Preserve labels, value/min/max, increments, touch, keyboard and VoiceOver. Risk is lost focus, affordance, or screen-reader actions. Control substitution needs review if UX scope changes; production Apply follows evidence. |
| C. Upgrade framework/engine | PR fixes one framework trigger, not general iOS engine robustness. No compatible stable pair verified. Require owner approval, candidate version/revision proof and cross-platform runtime regression. |
| D. Isolated engine patch evaluation | If graph/runtime evidence warrants it, separately approve a custom engine diagnostic build logging unknown IDs, root replacement and prune before attempting a defensive lookup change. Toolchain/maintenance and timing risk are high; keep the pinned installed SDK untouched and do not transfer acceptance. |

Recommend gathering serialized update evidence before choosing a product
fix. Keep issue #1 In Progress / FAIL and #3 In Review / PASS. E.1 remains
open and native automation remains 2/10. The local targeted GitHub attempt
was blocked by DNS; pending intent preserves all acceptance gates.
