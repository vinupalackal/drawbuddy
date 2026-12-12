# architecture-evaluation Specification

## Purpose

Ensure that web architecture selection follows a comparable physical-device evaluation and explicit review.

## Requirements

### Requirement: Evidence before framework selection

React with TypeScript and Canvas 2D and Flutter Web SHALL remain candidates until equivalent workloads have been evaluated on approved physical reference devices. Selection SHALL follow documented evidence and owner review. Proposed numerical thresholds SHALL require separate approval.

#### Scenario: DB-AS-018 Compare approved physical workloads

- **GIVEN** the owner has approved a separate benchmark protocol, device matrix and fixtures
- **WHEN** the candidates are evaluated on equivalent input, drawing, persistence, startup and accessibility workloads
- **THEN** the reviewer receives comparable raw results, failures and coverage gaps before recording a selection
