import 'dart:io';

import '../test/support/retained_semantics_graph.dart';

void check(bool value, String name) {
  if (!value) throw StateError(name);
  stdout.writeln('PASS $name');
}

void main() {
  final graph = RetainedSemanticsGraph();
  final first = graph.apply([
    const SemanticsDeltaNode(0, traversal: [1]),
    const SemanticsDeltaNode(1, traversal: [2]),
    const SemanticsDeltaNode(2),
  ]);
  check(
    first.unknownChildren.isEmpty,
    'complete tree resolves forward references',
  );
  final incremental = graph.apply([
    const SemanticsDeltaNode(1, traversal: [2], hitTest: [2]),
  ]);
  check(
    incremental.unknownChildren.isEmpty,
    'retained child need not be serialized again',
  );
  final orphan = graph.apply([const SemanticsDeltaNode(3, traversalParent: 7)]);
  check(
    orphan.unreachableUpdates.contains(3) && orphan.unknownChildren.isEmpty,
    'unreachable serialized node and unknown child are separate findings',
  );
  final reference = graph.apply([
    const SemanticsDeltaNode(1, traversal: [2, 3], hitTest: [4]),
  ]);
  check(
    reference.unknownChildren.contains((
      parent: 1,
      child: 3,
      order: 'traversal',
    )),
    'a pruned orphan later referenced is an unknown child',
  );
  check(
    reference.unknownChildren.contains((parent: 1, child: 4, order: 'hitTest')),
    'hit-test edges are checked independently',
  );
  final removal = graph.apply([const SemanticsDeltaNode(0)]);
  check(
    removal.removed.containsAll([1, 2]),
    'root reachability prunes old descendants',
  );
  final stale = graph.apply([
    const SemanticsDeltaNode(0, traversal: [2]),
  ]);
  check(stale.unknownChildren.length == 1, 'old removed child is not retained');
  final hitOnly = graph.apply([
    const SemanticsDeltaNode(0, hitTest: [5]),
    const SemanticsDeltaNode(5),
  ]);
  check(
    hitOnly.unknownChildren.isEmpty && hitOnly.unreachableUpdates.contains(5),
    'hit-test-only node resolves in the delta but does not survive pruning',
  );

  // Reduced negative control using the owner-reported edge IDs. This is not
  // the full captured Flutter update stream.
  final studio = RetainedSemanticsGraph();
  final early = studio.apply([
    const SemanticsDeltaNode(0),
    const SemanticsDeltaNode(28),
    const SemanticsDeltaNode(29),
  ]);
  final later = studio.apply([
    const SemanticsDeltaNode(0, traversal: [46, 48, 51]),
    const SemanticsDeltaNode(46, traversal: [28]),
    const SemanticsDeltaNode(48, traversal: [29]),
    const SemanticsDeltaNode(51, identifier: 'studio.canvas'),
  ]);
  check(
    early.unreachableUpdates.containsAll([28, 29]) &&
        later.unknownChildren.contains((
          parent: 46,
          child: 28,
          order: 'traversal',
        )) &&
        later.unknownChildren.contains((
          parent: 48,
          child: 29,
          order: 'traversal',
        )),
    'reduced Studio sequence detects both owner-reported dangling edges',
  );
}
