# guided-learning Specification

## Purpose

Define authored digital learning, coloring, tracing and complementary paper activities with local progress.

## Requirements

### Requirement: Authored catalog and validation

The MVP SHALL distribute authored, versioned lessons and activities with rights provenance, age-appropriate review and validated asset references. The catalog SHALL support browsing by category.

#### Scenario: DB-AS-026 Validate provisioned content

- **GIVEN** a candidate starter pack with version, license, attribution and accessibility metadata
- **WHEN** the pack is validated and provisioned
- **THEN** only reviewed complete activities become available offline and the applicable versions are recorded

### Requirement: Guided digital practice

Lessons SHALL show a finished reference and offer paced steps, accessible instructions, replay and editable digital practice. Reference overlays SHALL be protected and adjustable independently of art.

#### Scenario: DB-AS-012 Complete a guided lesson

- **GIVEN** an authored lesson and a local drawing
- **WHEN** a learner views the finished example, walks steps back and forward, adjusts reference opacity and finishes
- **THEN** the lesson and reference remain intact and advancement needs no camera, feedback or network

### Requirement: Local learning progress

The product SHALL save progress locally with lesson version, attempt and drawing reference so a learner can resume or retain completion.

#### Scenario: DB-AS-013 Resume a lesson

- **GIVEN** a saved in-progress or completed attempt
- **WHEN** the learner closes and reopens offline
- **THEN** the pinned lesson resumes at the recorded step or shows completion without transmitting learner data

### Requirement: Coloring and tracing

The MVP SHALL offer authored coloring pages, basic shape tracing and freehand coloring using protected guides and editable marks.

#### Scenario: DB-AS-015 Complete coloring and tracing activities

- **GIVEN** a provisioned coloring page and a tracing activity
- **WHEN** a learner edits both, uses undo and resumes a saved project
- **THEN** each guide remains intact and the learner can complete the activity without a score

### Requirement: Paper companion

The MVP SHALL provide authored paper-based companion activities with materials and safety guidance where relevant alongside the primary digital editor.

#### Scenario: DB-AS-035 Follow a paper companion

- **GIVEN** a provisioned paper companion and a digital activity
- **WHEN** a learner chooses the paper activity offline and later returns to digital drawing
- **THEN** instructions are accessible without a camera, login or upload, and the digital editor remains available
