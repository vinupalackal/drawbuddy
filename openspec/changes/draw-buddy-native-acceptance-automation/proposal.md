## Why

Native acceptance depends on repeated owner interaction and does not yet explain the reported portrait and simulated pan/zoom failures. Reproducible, isolated tests should reduce that effort while preserving genuine platform and physical-device evidence.

## What Changes

- Define N01–N26 and map them to existing product scenarios and MVP tasks.
- Propose a Node launcher using the Mac web runner's evidence conventions, Flutter SDK integration tests for shared app assertions, and narrow native drivers for OS interactions.
- Require capability preflight, independently runnable scenarios, disposable projects, actual launch/lifecycle and file-delivery evidence, and separate verdicts for unsupported or unavailable environments.
- Start with portrait and pan/zoom diagnosis. Design manual-dispatch self-hosted jobs, with activation separately approved.
- Preserve existing product requirements, all twenty MVP tasks, historical evidence, both web bundle identities, and the deferred benchmark and draft journal.

## Capabilities

### New Capabilities

- `native-functional-acceptance`: Target selection, isolated native automation, evidence classification, and reporting.

### Modified Capabilities

None. This adds an acceptance capability without changing the product's behavior requirements.

## Impact

If approved, implementation touches the native acceptance runner, test targets and fixtures, app accessibility identifiers, and documentation. No new service is required. Native test dependencies, a dedicated test identity and signing on physical devices require the decisions in the design. Existing owner baseline is 30/30 browser scenarios on the preserved web bundle, zero candidate browser results, 8/8 owner Flutter tests, 15/15 native storage checks, owner-verified iPhone simulator build/install/launch, and manual iPhone results of 6 PASS, 2 FAIL, 18 NOT_RUN. Android lacks its usable toolchain. MVP acceptance remains 2/20. Manual verdicts do not count as automated passes.
