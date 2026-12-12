# Architecture evaluation delta

## MODIFIED Requirements

### Requirement: Evidence before framework selection

React with TypeScript and Canvas 2D and Flutter Web SHALL remain candidates until equivalent workloads have been evaluated on approved physical reference devices. Selection SHALL follow documented evidence and owner review. Proposed numerical thresholds SHALL require separate approval.

#### Scenario: DB-AS-018 Compare approved physical workloads

- **GIVEN** the owner has approved a separate benchmark protocol, device matrix and fixtures
- **WHEN** the candidates are evaluated on equivalent input, drawing, persistence, startup and accessibility workloads
- **THEN** the reviewer receives comparable raw results, failures and coverage gaps before recording a selection

#### Scenario: Required evidence is missing

- **GIVEN** a required environment lacks physical-device evidence, or the configurations did not use an equivalent workload
- **WHEN** the reviewer evaluates the comparison
- **THEN** the affected comparison remains blocked and the reviewer cannot use automation-only or non-equivalent results to approve a candidate

## ADDED Requirements

### Requirement: Candidate behavior and fixture equivalence

The benchmark SHALL compare isolated, production-representative builds using identical versioned fixtures, user flows, drawing semantics and acceptance observations. Actual rendering and fallback modes SHALL be reported separately.

#### Scenario: Verify comparable synthetic runs

- **GIVEN** two candidate configurations and approved synthetic fixtures for ink, documents, accessibility and failure recovery
- **WHEN** the same flows are exercised
- **THEN** geometry and document invariants match, visual comparisons use approved tolerances, and reports identify any configuration differences or parity failures
- **AND** stored and exported fixtures contain only synthetic data, with no real learner identity or artwork

### Requirement: Physical execution and repeatable measurements

Each required configuration SHALL provide repeatable results from approved physical environments with reproducible fixture and build identities and comparable measurement boundaries.

#### Scenario: Record repeatable physical evidence

- **GIVEN** an approved reference matrix and equivalent workloads
- **WHEN** the team measures both builds on a required reference environment
- **THEN** the record identifies the hardware, input, runtime, browser, active renderer, fixture digests, test conditions, raw observations, timing method and failures

### Requirement: Verify browser lifecycle and accessible workflows

Each benchmark candidate SHALL demonstrate the foundation's editing, revision, single-writer, offline update and accessible workflow guarantees within the approved benchmark scope.

#### Scenario: Exercise recovery and accessible interaction

- **GIVEN** identical synthetic drawings and versioned course assets plus supported keyboard, assistive technology and pointer configurations
- **WHEN** a tester exercises drawing and navigation and injects quota failure, interrupted saves, stale writer and incompatible update events
- **THEN** the evidence shows whether each candidate preserves the valid revision, blocks stale overwrites, retains recoverable work and exposes usable controls and recovery status

### Requirement: Evidence review and benchmark isolation

The benchmark SHALL keep experimental artifacts separate from production and SHALL provide a decision record with pass, fail, blocked and unrun outcomes, evidence limitations and unresolved trade-offs. Prototype code SHALL NOT become production baseline through this change.

#### Scenario: Review the comparison before selection

- **GIVEN** the benchmark evidence package and a published protocol
- **WHEN** the owner reviews required gates, performance, accessibility and maintainability
- **THEN** the record exposes deviations, uncertainties and required reruns, and any framework selection requires separate explicit approval
