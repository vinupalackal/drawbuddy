/// Models the pinned iOS bridge's graph membership before a malformed delta.
/// Does not emulate object creation for unknown IDs or unordered-map mutation.
final class SemanticsDeltaNode {
  const SemanticsDeltaNode(
    this.id, {
    this.traversal = const [],
    this.hitTest = const [],
    this.traversalParent,
    this.identifier = '',
  });
  final int id;
  final List<int> traversal;
  final List<int> hitTest;
  final int? traversalParent;
  final String identifier;
}

typedef UnknownChild = ({int parent, int child, String order});

final class RetainedSemanticsGraph {
  final _retained = <int, SemanticsDeltaNode>{};

  ({
    List<UnknownChild> unknownChildren,
    Set<int> removed,
    Set<int> unreachableUpdates,
  })
  apply(List<SemanticsDeltaNode> delta) {
    final updated = {for (final node in delta) node.id: node};
    if (updated.length != delta.length) {
      throw const FormatException('Duplicate semantics node ID in one update');
    }
    final available = {..._retained, ...updated};
    final unknown = <UnknownChild>[
      for (final node in delta) ...[
        for (final child in node.traversal)
          if (!available.containsKey(child))
            (parent: node.id, child: child, order: 'traversal'),
        for (final child in node.hitTest)
          if (!available.containsKey(child))
            (parent: node.id, child: child, order: 'hitTest'),
      ],
    ];
    // The pinned iOS bridge prunes via SemanticsObject.children, populated
    // from traversal order. It resolves hit-test references but does not use
    // them to keep objects reachable.
    final reachable = <int>{};
    final pending = <int>[0];
    while (pending.isNotEmpty) {
      final id = pending.removeLast();
      final node = available[id];
      if (node != null && reachable.add(id)) pending.addAll(node.traversal);
    }
    final removed = _retained.keys.toSet().difference(reachable);
    final unreachableUpdates = updated.keys.toSet().difference(reachable);
    _retained
      ..clear()
      ..addEntries(
        available.entries.where((entry) => reachable.contains(entry.key)),
      );
    return (
      unknownChildren: unknown,
      removed: removed,
      unreachableUpdates: unreachableUpdates,
    );
  }
}
