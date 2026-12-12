# drawing-workspace Specification

## Purpose

Define editable canvas behavior and consistent interaction for drawing across supported input devices.

## Requirements

### Requirement: Editable canvas

The application SHALL allow a guest to create and edit an editable drawing with stable logical dimensions and freehand strokes.

#### Scenario: DB-AS-002 Create and edit a drawing

- **GIVEN** a new guest project
- **WHEN** the user creates a canvas and makes a tap and a continuous stroke
- **THEN** both are editable marks and document dimensions remain stable after viewport resize

### Requirement: Supported drawing input

The editor SHALL accept mouse, touch and compatible stylus events and transform positions into document coordinates. Unsupported pressure SHALL fall back to fixed-width ink.

#### Scenario: DB-AS-003 Mouse stroke

- **GIVEN** a panned and zoomed canvas
- **WHEN** the user draws with a mouse
- **THEN** visible ink and saved coordinates align with expected document positions

#### Scenario: DB-AS-004 Touch stroke

- **GIVEN** a touch viewport
- **WHEN** a user draws, navigates and cancels a pointer
- **THEN** gestures follow the active tool and cancellation clears transient marks without leaving the tool stuck

#### Scenario: DB-AS-005 Supported stylus

- **GIVEN** compatible stylus and a browser with or without pressure samples
- **WHEN** the user draws with the stylus
- **THEN** the stroke remains usable even without pressure data

### Requirement: Tools and viewport

The proposed editor SHALL expose pencil, pen, marker, brush, width, palette, custom color and eraser controls. Smoothing and viewport transforms SHALL preserve document geometry and protected guides.

#### Scenario: DB-AS-021 Tools and viewport invariants

- **GIVEN** a protected reference and a known editable stroke fixture
- **WHEN** the user selects tools, changes settings, erases, cancels input and pans or zooms
- **THEN** style and position match the expected fixture, only editable art is erased and zoom controls are available without gestures

### Requirement: Undo and redo

Completed edits SHALL be reversible and redoable in order. A new edit after undo SHALL invalidate the redo branch.

#### Scenario: DB-AS-006 Restore ordered edits

- **GIVEN** a drawing containing an ink edit and an erase edit
- **WHEN** the user undoes, redoes and then branches from an earlier state
- **THEN** document states match the ordered checkpoints and the former redo path is unavailable
