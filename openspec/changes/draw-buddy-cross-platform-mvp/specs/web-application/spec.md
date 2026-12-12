## MODIFIED Requirements

### Requirement: Responsive navigation

The application SHALL expose core navigation on supported desktop, tablet and mobile browser viewports, including installation entry points where the browser supports them. The initial web release validation SHALL cover actual Chrome and Safari on macOS. Additional browser and device acceptance SHALL be recorded when those configurations are validated.

#### Scenario: DB-AS-022 Responsive navigation

- **GIVEN** each approved viewport, including text zoom and orientation changes
- **WHEN** the user visits the editor, learning and gallery routes
- **THEN** controls remain reachable, focus stays visible, dialogs can be dismissed and install support does not gate browser use

#### Scenario: DB-AS-037 Validate initial macOS web targets

- **GIVEN** the release candidate and an approved version of actual Chrome or Safari on macOS
- **WHEN** a guest uses navigation, provisioned offline workflows, accessible controls and project recovery
- **THEN** each browser records its own functional, PWA, accessibility and data-integrity results
