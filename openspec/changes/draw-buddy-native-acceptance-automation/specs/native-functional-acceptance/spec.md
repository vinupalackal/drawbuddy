## Purpose

Provide reproducible native automation evidence for the existing Draw Buddy product acceptance criteria while protecting owner projects.

## ADDED Requirements

### Requirement: Isolated scenario execution

The acceptance runner SHALL verify target readiness and test app identity, support independent and full runs, and restrict actions to disposable synthetic fixtures and owned processes.

#### Scenario: Protect existing artwork on target mismatch

- **WHEN** the device, app identity or project under a destructive test cannot be verified
- **THEN** the runner records the blocker and leaves all owner processes and project data intact

### Requirement: Native scenario evidence

Automation SHALL preserve stable N01–N26 identifiers, verify logical state and observable outcomes, and distinguish widget-generated input, OS-injected input, actual file delivery and physical interaction.

#### Scenario: Unsupported gestures or native handoff

- **WHEN** the test framework cannot produce the required contacts or prove file delivery
- **THEN** the scenario records BLOCKED_UNSUPPORTED and retains the available trace without a passing verdict

#### Scenario: Restore after a real restart

- **WHEN** an owned test app is terminated and relaunched after a confirmed commit
- **THEN** the recorded project identity, committed revision and restored logical document match

#### Scenario: Verify standalone iOS pan with operator-assisted native simulator input

- **WHEN** the operator moves two actual simultaneous contacts on the isolated iOS simulator app using supported input forwarding
- **THEN** the runner validates identity-bound contact delivery, equal-direction translation, preserved spacing and scale, complete release, unchanged committed artwork, and correctly mapped subsequent drawing and durable readback
- **AND** the runner calculates its own verdict and labels the input operator-assisted native simulator touch, independently of scripted XCTest, Flutter-generated events, trackpad interaction and physical touch
- **AND** unavailable contact delivery retains a blocker and does not relax Android or other acceptance requirements

### Requirement: Reproducible native acceptance reports

The runner SHALL write local Markdown, JSON and JUnit reports with build and device identity, input provenance, and per-scenario verdict and diagnostics. Failed and blocked required scenarios SHALL make the aggregate unsuccessful while independent work may continue.

#### Scenario: Distinguish a scenario failure from infrastructure evidence

- **WHEN** one scenario fails after build and launch and independent scenarios remain runnable
- **THEN** the final report preserves the failure, records independently executed scenarios, and does not count prerequisite stages as scenario passes
