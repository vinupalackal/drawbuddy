# local-project-management Specification

## Purpose

Define local project management, consistent revisions, safe file exchange and recoverable editing failures.

## Requirements

### Requirement: Transactional autosave

The product SHALL publish only complete revisions through an atomic commit that validates writer ownership and base revision. It SHALL display save success only after commit and preserve the last valid committed revision on a failed edit.

#### Scenario: DB-AS-007 Acknowledge a committed autosave

- **GIVEN** a guest has completed an edit
- **WHEN** autosave succeeds
- **THEN** the saved status identifies a committed revision with its necessary assets

#### Scenario: DB-AS-017 Report interrupted save

- **GIVEN** an existing valid revision and an edit awaiting save
- **WHEN** quota is exhausted or the transaction is interrupted
- **THEN** the failure is visible and the last valid revision remains intact

#### Scenario: DB-AS-029 Recover a valid revision after storage failure

- **GIVEN** a synthetic project with known revision and asset digests
- **WHEN** a write is interrupted before or after completion, quota fails, or the newest revision is damaged
- **THEN** the newest complete valid revision available is recoverable with matching asset digests and the app offers retry or export of remaining in-memory edits

### Requirement: Editable gallery and local deletion

The product SHALL reopen editable projects and support rename, duplicate and delete with thumbnails tied to committed revisions. Deletion SHALL remove app-managed copies of the project and discard unreferenced assets within the defined local storage context.

#### Scenario: DB-AS-008 Reopen after restart

- **GIVEN** a saved guest project with strokes and references
- **WHEN** the browser restarts
- **THEN** the committed revision reopens with its editable state

#### Scenario: DB-AS-027 Manage gallery projects

- **GIVEN** a project with a stale thumbnail
- **WHEN** the guest renames, duplicates and deletes the original
- **THEN** the copy stays independent, its thumbnail is consistent and the original is absent from local access without affecting separately downloaded files

### Requirement: Editable project backup and restore

The product SHALL export editable projects with their required assets and SHALL validate and import supported backups as distinct projects. The product SHALL explain that browser working storage can be cleared and portable backups are needed for recovery from origin loss.

#### Scenario: DB-AS-011 Round-trip an editable backup

- **GIVEN** an editable project with a protected asset
- **WHEN** a guest exports and imports its backup while offline
- **THEN** a new project preserves editable content, required assets and appearance

#### Scenario: DB-AS-030 Restore after origin data loss

- **GIVEN** a valid downloaded backup and a guest browser profile whose site data was cleared
- **WHEN** the guest reprovisions and imports locally
- **THEN** a distinct editable project is restored from the backup, and the UI explains that working files without backups cannot be recovered from erased origin data

### Requirement: Validate imports and schema compatibility

The product SHALL validate file structure, schema, resources and asset references against documented bounds before a write. Unsupported, malformed or oversized files SHALL leave existing projects unchanged and produce actionable feedback.

#### Scenario: DB-AS-016 Reject invalid or unsupported imports

- **GIVEN** malformed, oversized and unsupported-schema fixtures
- **WHEN** the guest attempts local import
- **THEN** processing stays within configured resource limits, rejects active or invalid content, reports the reason, and preserves existing records and original files

### Requirement: Flattened image export

The product SHALL export PNG and JPEG with document dimensions and documented background handling. Personal references SHALL be excluded by default and included only through explicit selection.

#### Scenario: DB-AS-010 Export a flattened image

- **GIVEN** a guest drawing with a protected reference
- **WHEN** the guest downloads PNG and JPEG with the default options
- **THEN** outputs are valid at document dimensions, omit the protected reference and leave the editable project unchanged
