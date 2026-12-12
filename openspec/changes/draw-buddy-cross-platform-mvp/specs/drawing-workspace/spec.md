## ADDED Requirements

### Requirement: Shared portable drawing semantics

The drawing domain SHALL represent logical dimensions, ordered layers and editable operations using a deterministic versioned document. Freehand geometry, width, color, opacity, erase behavior, undo and redo SHALL preserve logical meaning across supported targets. Input coordinates SHALL be mapped through the inverse viewport transform. Raster export SHALL composite visible artwork in layer order; protected guides SHALL follow the existing export inclusion rule.

#### Scenario: DB-AS-043 Preserve shared drawing semantics

- **GIVEN** a deterministic pencil, eraser and viewport fixture on supported targets
- **WHEN** the user draws, undoes, redoes, exports and reopens the editable project on another target
- **THEN** logical geometry, colors, opacity, history semantics and rendered layer ordering follow the agreed fixture and file contract

### Requirement: Core editable layers

The studio SHALL allow creation and selection of drawing layers and support visibility, opacity and ordering. Edits SHALL apply only to the eligible active layer. Layer changes SHALL participate in undo and redo and remain editable after reopen.

#### Scenario: DB-AS-044 Edit and export ordered layers

- **GIVEN** a document with two overlapping layers
- **WHEN** the user selects, hides, reorders or changes opacity and then undoes an operation
- **THEN** retained state and subsequent export reflect the resulting layer composition and the input targets only the eligible layer
