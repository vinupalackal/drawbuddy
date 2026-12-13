# N18 isolated damaged-head recovery exploration

**Disposition** N18_EXPLORATION_COMPLETE_IMPLEMENTATION_READY. N18 remains
BLOCKED, E.1 remains open, and native automation remains 2/10. This exploration
found a historical failure-reporting defect and reproduced a separate
lease-sensitive assertion in the current harness. Native recovery and export
still need execution evidence. Scope is issue #2 (NA-N18), E.1 and N18, with
MVP tasks 3.1/6.2 and DB-AS-029/040. Delivery also exercises the existing
editable backup and explicit native handoff contract.

## Historical evidence

| Evidence | What actually happened |
| --- | --- |
| [yZxdsp](../../../app/results/native-acceptance-yZxdsp/report.json) | Process restart and committed checksum assertions ran. Damaged-head recovery was incomplete. |
| [w5DdKh](../../../app/results/native-acceptance-w5DdKh/report.json) | Owner iPhone 18 Pro simulator, iOS 27.2, Flutter 3.47.9, Dart 3.13.7. Source SHA-256 `c0e09671f1d4e70632e5827453270b06082b432e57f9dd51b59f172265fbe41c`. No binary hash in the selected report. |
| Normal restart (local artifact: `app/results/native-acceptance-w5DdKh/ios-N18-xctest.log`) and damaged fixture setup (local artifact: `app/results/native-acceptance-w5DdKh/ios-N18-prepare-recovery.log`) | Both XCTest bundles passed. Setup emitted target `c0f2c51d813e290d1a14e1c51bbefdf5`, predecessor CRC `9a74080c`, head CRC `f747d05d`, then terminated the fixture app. |
| Recovery XCTest (local artifact: `app/results/native-acceptance-w5DdKh/ios-N18-recover-predecessor.log`) | Found the exact target on relaunch and observed revision 1, CRC `9a74080c`, one stroke and drawing hash `214222057`. First failing assertion was line 177, “Recovered predecessor must be read only.” The old test checked displayed text. The evidence does not establish the controller's read-only state or a product defect. |
| [Later local preflight](../../../app/results/native-acceptance-ClXFey/report.json) | BLOCKED_ENVIRONMENT before native execution. Does not supersede the owner's runtime observations. |

The initial container and target record were usable. The isolated XCTest
could not have reopened the injected predecessor otherwise. The final
report was BLOCKED_ENVIRONMENT because a later read of the old absolute
path returned ENOENT and masked the XCTest failure. The historical log has
only the pre-fault container lookup. Container remapping, disappearance or
a different post-test filesystem state remain hypotheses; the evidence
cannot distinguish them. Wrong ID, extension, initial directory and
unsaved fixture do not explain this execution's initial successful access.
The current source already checks the controller read-only bit and
re-resolves the container before post-test readback, recording the primary
XCTest failure separately. That implementation lacks fresh runtime evidence.

## Authoritative storage path and recovery contract

AppDelegate obtains the app-private Application Support directory using
FileManager and appends `draw-buddy-projects`. Flutter uses that result
to create NativeProjectStore. The test runner assigns a random isolated
bundle ID and uses `xcrun simctl get_app_container <device> <bundle> data`.
The authoritative expected file is
`<data>/Library/Application Support/draw-buddy-projects/<32-hex-project-id>.project`.
The historical lookup agrees with this relative structure. It did not
capture an app-side absolute path for comparison. Do not hard-code container
UUIDs or inspect owner storage. A later path may differ; only accept it
after fresh identity and synthetic manifest verification.

NativeProjectStore uses a shared advisory lock and atomic pending-file
replacement. The snapshot holds the outer lease owner/expiry and the
project row. The current envelope is `row.text`, the predecessor envelope
is `row.previous`, and there is no separate predecessor file. A valid save
checks ownership and expected revision, validates the existing head and
keeps that head as predecessor. ProjectRepository validates CRC, identity
and revision. On an invalid head it accepts only a valid same-project
adjacent predecessor. Studio opens that result with read-only controls and
no autosave, reports recovery, and encodes the recovered project for
explicit editable backup export. The isolated native share receiver writes
the delivered file and a completion marker under Application Support.
Exact CRC and logical bytes must be checked after the delivery.

### Confirmed lease-sensitive assertion

The current runner compares the **entire** damaged target file before
relaunch to after delivery. A synthetic, file-backed probe used the
production repository with a deterministic clock, valid two-revision
history and only a changed head CRC. With a live previous lease, reopen
fell back to a read-only repository read and the complete file matched.
After lease expiry, reopening acquired a new lease and recovered the same
predecessor; the row and both document envelopes matched, but the whole
file differed due to owner/expiry metadata. This is a confirmed timing
dependency in the current harness assertion, not the cause of the historic
ENOENT. Do not accept arbitrary file differences. Separate and validate
the authorized acquisition at reopen and keep an exact full byte assertion
across the rejected draw and export after that acquisition. Preserve exact
head and predecessor bytes end-to-end and neighbor bytes at every phase.
If the physical snapshots differ outside the authorized lease transition,
fail without restoring or overwriting the source.

Current setup creates a target in its own isolated installation and the
normal restart test also creates a project. The neighbor comparison hashes
all other project files but does not require any to exist; an empty
comparison can pass. Make a named synthetic neighbor an explicit prerequisite
with independent identity evidence. One verified neighboring project is
sufficient to exercise isolation; extra projects are test coverage, not
a new product requirement. No need to test migration or simulate actual
storage loss to satisfy this damaged-head case.

## Apply work package and test mapping

| Case | Requirement and expected automated evidence | Layer |
| --- | --- | --- |
| N18-DISC | E.1, DB-AS-040. Match device, isolated bundle, app-reported repository location, fixture IDs and regular file paths before fault and after relaunch. Reject wrong or stale mapping, production identity, unsafe path/symlink, missing or incomplete record. No broad path search. | Node fake container lookups and synthetic filesystem; real simctl and application probe |
| N18-FAULT | E.1, DB-AS-029/040. Explicit target plus at least one validated neighbor; terminated preparation with rev 1 and 2 CRCs, stroke IDs and row bytes. Validate both, inject a target-only CRC change atomically while quiescent. Reject mismatched project, version, CRC, absent/invalid or nonadjacent predecessor before writing. | Node fixture and Dart native store; real XCTest termination |
| N18-RECOVER | DB-AS-029/040. Reopen the exact row through the app and observe the original revision 1 identity, CRC and strokes, read-only state and recovery explanation. Deliberate draw cannot change the document or commit a revision. Negative missing/invalid predecessor must fail safely in repository regression. | Dart, Flutter where applicable, XCTest |
| N18-DURABLE | DB-AS-029/040. Real before/after snapshots bracket acquire separately from rejected draw and export. Assert exact target document row and neighbor bytes, valid lease-only changes during normal acquire, exact bytes across rejected editing. Verify both active and expired lease branches using a deterministic clock. | File-backed Dart and Node, host readback in XCTest |
| N18-DELIVER | Existing editable backup and DB-AS-040/042 boundary. Tap the native export and select the isolated receiver. Require the single intended completed file, validate version, CRC, original identity, revision and exact predecessor logical bytes, and compare final file state. Missing, malformed, foreign, wrong-revision or incomplete delivery cannot pass. | Node negative fixtures and native XCTest system share |
| N18-RESULT | E.1 evidence. Preserve first XCTest error even if post-test storage or share inspection also fails; report per-stage evidence, source/binaries and cleanup ordering. | Node runner regression and on-device reports |

Cancellation and receiver failure are useful negative checks where affected
by test-driver changes. The existing broader import/cancellation round trips
belong to handoff coverage; they need not become extra N18 native journeys.
No new production API, persistence schema, lease rule or recovery behavior
is proposed. Recovery reporting is an existing user-visible requirement;
the debug read-only bit is supplemental and does not by itself prove it.

Start Apply by pinning the historical first-failure masking and the
lease-sensitive false failure with automated fixtures. Then add isolated
identity and stage markers, explicit neighbor proof, and the separate
readback assertions, developing negative cases with each change. Retain
exact existing checks for termination/relaunch and delivered backup bytes.
Execute focused Node and native store suites, Dart analysis, Swift checking,
applicable Flutter tests, strict OpenSpec validation, and focused real iOS
N18 after the diagnostics are ready. Keep machine-readable hashes and
per-stage verdicts plus the human-readable report. Where affected, run
N13/N14 for store and open changes, N17 for shared process orchestration,
N21 for shared export changes, and the N16 storage/lease checks for any shared
writer change. Production storage is outside this planned harness-only Apply;
web and N15 acceptance should not be rerun or changed absent a relevant code
change.

## Exploration verification and tracking

77 Node regressions, 21 native storage checks, both synthetic lease-branch
probes, and 13 strict OpenSpec validations passed. The historical XCTest
bundles recorded two passed tests and one failed test. No new Flutter or
native runtime test was required for this documentation-only exploration.
Local CoreSimulator remains restricted and the latest N18 local preflight
is blocked. Do not rerun the unchanged native scenario.

After Apply implements and tests the stage evidence, run from the workspace
root on the owner host with the pinned toolchain and already booted simulator:

```sh
node app/tool/native_acceptance.mjs --platform ios \
  --device 6E81BFF0-034D-48E3-A4FE-4F233166C534 --scenario N18
```

This run must resolve both container observations, identify any mapping
change, and distinguish controller recovery, editing protection and delivered
bytes before isolated cleanup. E.1, #2 and the cross-scenario closure gates
remain open. Latest available project readback (local artifact: `tools/github/results/verify-hlGIGr/report.json`)
shows #2 In Progress / BLOCKED. The targeted local attempt could not resolve
GitHub, so retain the pending intent. N15 and N16 remain independent and their
evidence was not edited.
