# offline-lifecycle Specification

## Purpose

Make provisioned web creation available offline and protect projects while application and lesson releases change.

## Requirements

### Requirement: Provisioned PWA operation

The application SHALL support PWA capability and disclose offline readiness only after verifying the complete compatible shell and starter content. The provisioned core drawing, project and activity workflows SHALL function offline without external services.

#### Scenario: DB-AS-009 Run offline after provisioning

- **GIVEN** complete provisioning and a saved drawing
- **WHEN** the browser starts without a network
- **THEN** the guest can draw, save, reopen, use provisioned lessons and export

#### Scenario: DB-AS-024 Report incomplete provisioning

- **GIVEN** a release is missing a required application or starter asset
- **WHEN** provisioning is interrupted or the browser starts offline before provisioning completes
- **THEN** the UI identifies incomplete readiness wherever the shell can load, and does not report the release ready

### Requirement: Compatible staged update

A candidate release SHALL activate only with compatible application, project schema, worker protocol and content versions. An interrupted candidate SHALL NOT invalidate the last coherent provisioned release.

#### Scenario: DB-AS-033 Recover from interrupted or mismatched update

- **GIVEN** a coherent provisioned release
- **WHEN** an update delivers a bad manifest or missing asset and the device goes offline
- **THEN** the last coherent release remains usable with matching assets and the candidate stays inactive

### Requirement: Preserve active work during updates

Updates SHALL preserve unsaved work, protect committed data and keep lesson attempts readable. Activation SHALL wait until affected sessions can preserve work and tolerate any migration. Unsupported schema combinations SHALL expose a safe recovery path without overwriting data.

#### Scenario: DB-AS-034 Preserve edits and pinned lessons through activation or rollback

- **GIVEN** an older tab has unsaved artwork and an attempt pinned to prior content
- **WHEN** a candidate changes schema and content, migration is interrupted, then retried or rolled back
- **THEN** dirty work is preserved, the last readable revision and pinned attempt remain available or exportable through recovery, and retries neither duplicate projects nor activate incompatible writers
