# concurrent-editing Specification

## Purpose

Protect committed drawings against conflicting or stale writes from cooperating contexts sharing local storage.

## Requirements

### Requirement: One writable session per project

The product SHALL allow at most one writable session per project among cooperating contexts in the same supported local storage scope. Secondary sessions SHALL be read-only or may create an independent copy.

#### Scenario: DB-AS-031 Arbitrate two open tabs

- **GIVEN** two cooperating contexts open the same project
- **WHEN** both try to edit, inter-context notifications are delayed and the owner requests a handoff
- **THEN** only one is writable at any point, ownership transfers only after the current owner settles or explicitly preserves outstanding work, and the new writer reads the current revision

### Requirement: Reject invalid writers and recover after termination

Every commit SHALL check current writer ownership and expected base revision in the same atomic operation. Recovery after a writer exits or loses authority SHALL preserve the committed revision and present actionable choices for any surviving unsaved work.

#### Scenario: DB-AS-025 Reject a stale base revision

- **GIVEN** a secondary context holds an earlier revision across a migration or another commit
- **WHEN** it attempts a write based on that revision
- **THEN** the write is rejected without altering durable data and the UI offers reload or save as a distinct copy

#### Scenario: DB-AS-032 Recover after writer termination

- **GIVEN** the owner freezes, terminates or loses authority
- **WHEN** a new owner opens the project and the old session later resumes if still alive
- **THEN** only the new owner can commit after reloading the saved head, and any surviving unsaved old edits can be exported or saved independently
