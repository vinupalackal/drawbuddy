# privacy-and-safety Specification

## Purpose

Protect guest artwork and child-facing activities while keeping connected features outside the MVP.

## Requirements

### Requirement: Guest data and artwork privacy

Core authoring SHALL require no personal information or artwork upload. The product SHALL disclose local storage scope and deletion behavior and SHALL keep artwork out of diagnostic logs and unauthorized network transfers.

#### Scenario: DB-AS-028 Verify privacy and hosting boundaries

- **GIVEN** a guest session including a child-facing activity on a production-like deployment
- **WHEN** the guest creates, saves, exports and deletes a project while a reviewer inspects traffic and public bundles
- **THEN** no artwork or unapproved identifying telemetry is sent, provider secrets are absent, and the UI explains local deletion and shared-profile visibility

### Requirement: Deferred service boundary

AI-assisted creativity including lesson generation and sketch analysis SHALL require a separate post-MVP milestone. Cloud accounts and synchronization, public galleries, social interaction and cross-device collaboration SHALL remain outside MVP.

#### Scenario: DB-AS-020 Operate with external services disabled

- **GIVEN** a fully provisioned guest installation
- **WHEN** network access, AI and cloud services are unavailable
- **THEN** MVP work remains usable and no account, AI, public publishing or cross-device sync flow is exposed
